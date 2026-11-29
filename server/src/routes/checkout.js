import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { Order } from '../models/Order.js';
import { getOrCreateCart, priceCart } from '../services/cartService.js';
import { createOrderFromCart, markOrderPaid, verifyRazorpaySignature } from '../services/orderService.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';

const router = Router();

router.post('/checkout', optionalAuth, asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req);
  let address = req.body.address;
  if (req.body.addressId && req.user) {
    const found = req.user.addresses.id(req.body.addressId);
    if (!found) throw new AppError('Address not found', 404);
    address = found.toObject();
  }
  const { order, razorpay } = await createOrderFromCart(cart, {
    contact: req.body.contact,
    address,
    paymentMethod: req.body.paymentMethod,
    simulateFailure: req.body.simulateFailure,
    user: req.user,
  });
  res.status(201).json({
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      total: order.total,
      payment: order.payment,
      items: order.items,
      summary: {
        subtotal: order.subtotal,
        discount: order.discount,
        shipping: order.shipping,
        tax: order.tax,
        total: order.total,
        codAdvance: order.codAdvance,
      },
    },
    razorpay,
  });
}));

router.post('/payments/razorpay/verify', asyncHandler(async (req, res) => {
  verifyRazorpaySignature(req.body);
  const order = await markOrderPaid(req.body.orderId, {
    razorpayOrderId: req.body.razorpayOrderId,
    razorpayPaymentId: req.body.razorpayPaymentId,
  });
  res.json({ orderNumber: order.orderNumber, status: order.status });
}));

router.get('/orders', requireAuth, asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
  res.json({ orders });
}));

router.get('/orders/:orderNumber', optionalAuth, asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber.toUpperCase() });
  if (!order) throw new AppError('Order not found', 404);
  if (req.user) {
    if (order.user && order.user.toString() !== req.user._id.toString() && req.user.role === 'customer') {
      throw new AppError('Forbidden', 403);
    }
  } else if (req.query.phone && order.contact.phone !== req.query.phone) {
    throw new AppError('Forbidden', 403);
  }
  res.json({ order });
}));

// keep priced cart helper available for debugging carts during checkout UI
router.get('/checkout/preview', optionalAuth, asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req);
  res.json(await priceCart(cart, req.user));
}));

export default router;
