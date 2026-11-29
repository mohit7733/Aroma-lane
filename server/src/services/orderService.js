import crypto from 'crypto';
import mongoose from 'mongoose';
import { nanoid } from 'nanoid';
import { env } from '../config/env.js';
import { Cart } from '../models/Cart.js';
import { Coupon } from '../models/Coupon.js';
import { InventoryLog } from '../models/InventoryLog.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { getSettings } from '../models/Settings.js';
import { AppError } from '../utils/asyncHandler.js';
import { money } from '../utils/slugify.js';
import { priceCart } from './cartService.js';

function orderNumber() {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `AL-${stamp}-${nanoid(6).toUpperCase()}`;
}

export async function createOrderFromCart(cart, { contact, address, paymentMethod, simulateFailure, user }) {
  const priced = await priceCart(cart, user);
  if (!priced.items.length) throw new AppError('Cart is empty');
  if (!contact?.name || !contact?.email || !contact?.phone) throw new AppError('Contact details required');
  if (!address?.line1 || !address?.city || !address?.state || !/^\d{6}$/.test(String(address.pincode || ''))) {
    throw new AppError('Valid address with 6-digit pincode required');
  }

  const method = paymentMethod === 'cod' ? 'cod' : env.razorpayKeyId ? 'razorpay' : 'test';
  if (method === 'cod') {
    const settings = await getSettings();
    if (!settings.codEnabled) throw new AppError('COD is disabled');
  }

  if (simulateFailure && method === 'test') {
    throw new AppError('Payment failed', 400);
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    for (const line of priced.items) {
      const product = await Product.findById(line.productId).session(session);
      const variant = product?.variants.find((v) => v.sku === line.sku);
      if (!variant || variant.stock < line.qty) {
        throw new AppError(`Insufficient stock for ${line.name}`, 409);
      }
      variant.stock -= line.qty;
      await product.save({ session });
      await InventoryLog.create(
        [
          {
            product: product._id,
            sku: line.sku,
            delta: -line.qty,
            reason: 'order',
          },
        ],
        { session }
      );
    }

    if (priced.couponCode) {
      const coupon = await Coupon.findOne({ code: priced.couponCode }).session(session);
      if (coupon) {
        coupon.usedCount += 1;
        await coupon.save({ session });
      }
    }

    const settings = await getSettings();
    const paymentStatus = method === 'cod' || method === 'test' ? 'paid' : 'pending';
    const status = paymentStatus === 'paid' ? 'confirmed' : 'pending';

    const [order] = await Order.create(
      [
        {
          orderNumber: orderNumber(),
          user: user?._id || null,
          contact,
          address,
          items: [...priced.items, ...priced.samples].map((l) => ({
            product: l.productId,
            name: l.name,
            image: l.image || '',
            sku: l.sku,
            sizeLabel: l.sizeLabel,
            qty: l.qty,
            mrp: l.mrp,
            price: l.price,
            isSample: l.isSample,
          })),
          subtotal: priced.summary.subtotal,
          discount: priced.summary.discount,
          shipping: priced.summary.shipping,
          tax: priced.summary.tax,
          total: priced.summary.total,
          codAdvance: method === 'cod' ? Math.min(settings.codAdvance, priced.summary.total) : 0,
          couponCode: priced.couponCode,
          payment: {
            method,
            status: paymentStatus,
            mode: method === 'test' ? 'test' : 'live',
            razorpayOrderId: method === 'razorpay' ? `order_${nanoid(12)}` : '',
          },
          status,
          timeline: [{ status, note: 'Order placed', at: new Date() }],
        },
      ],
      { session }
    );

    cart.items = [];
    cart.couponCode = '';
    cart.sampleIds = [];
    await cart.save({ session });

    await session.commitTransaction();

    return {
      order,
      razorpay: method === 'razorpay'
        ? {
            key: env.razorpayKeyId,
            amount: Math.round(order.total * 100),
            currency: 'INR',
            orderId: order.payment.razorpayOrderId,
          }
        : null,
    };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

export function verifyRazorpaySignature({ orderId, razorpayOrderId, razorpayPaymentId, signature }) {
  if (!env.razorpayKeySecret) throw new AppError('Razorpay is not configured');
  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expected = crypto.createHmac('sha256', env.razorpayKeySecret).update(body).digest('hex');
  if (expected !== signature) throw new AppError('Invalid payment signature', 400);
  return true;
}

export async function markOrderPaid(orderNumber, payment) {
  const order = await Order.findOne({ orderNumber });
  if (!order) throw new AppError('Order not found', 404);
  if (order.payment.status === 'paid') return order;
  order.payment.status = 'paid';
  order.payment.razorpayPaymentId = payment.razorpayPaymentId;
  order.payment.razorpayOrderId = payment.razorpayOrderId;
  order.status = 'confirmed';
  order.timeline.push({ status: 'confirmed', note: 'Payment verified', at: new Date() });
  await order.save();
  return order;
}
