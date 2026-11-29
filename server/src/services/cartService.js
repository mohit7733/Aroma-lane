import { nanoid } from 'nanoid';
import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { Coupon } from '../models/Coupon.js';
import { Order } from '../models/Order.js';
import { getSettings } from '../models/Settings.js';
import { AppError } from '../utils/asyncHandler.js';
import { discountPercent, money } from '../utils/slugify.js';

export async function getOrCreateCart(req) {
  let token = req.headers['x-cart-token'];
  let cart = null;

  if (req.user) {
    cart = await Cart.findOne({ user: req.user._id });
    if (!cart && token) {
      cart = await Cart.findOne({ token });
      if (cart) {
        cart.user = req.user._id;
        await cart.save();
      }
    }
  }

  if (!cart && token) cart = await Cart.findOne({ token });

  if (!cart) {
    token = nanoid(24);
    cart = await Cart.create({
      token,
      user: req.user?._id || null,
      items: [],
    });
  }

  return cart;
}

export async function priceCart(cart, user = null) {
  const settings = await getSettings();
  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: productIds }, status: 'active' }).populate(
    'brand',
    'name slug'
  );
  const byId = Object.fromEntries(products.map((p) => [p._id.toString(), p]));

  const lines = [];
  for (const item of cart.items) {
    const product = byId[item.product.toString()];
    if (!product) continue;
    const variant = product.variants.find((v) => v.sku === item.sku);
    if (!variant) continue;
    const qty = Math.min(item.qty, Math.max(variant.stock, 0));
    if (qty <= 0) continue;
    lines.push({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      brand: product.brand?.name || '',
      image: product.images?.[0]?.url || '',
      sku: variant.sku,
      sizeLabel: variant.sizeLabel,
      qty,
      mrp: variant.mrp,
      price: variant.price,
      stock: variant.stock,
      lineTotal: money(variant.price * qty),
      discountPercent: discountPercent(variant.mrp, variant.price),
      isSample: false,
    });
  }

  let subtotal = money(lines.reduce((s, l) => s + l.lineTotal, 0));
  let discount = 0;
  let freeShipping = false;
  let couponMessage = '';
  let couponCode = cart.couponCode || '';

  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), active: true });
    const now = new Date();
    if (
      !coupon ||
      (coupon.startsAt && coupon.startsAt > now) ||
      (coupon.endsAt && coupon.endsAt < now) ||
      (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) ||
      subtotal < coupon.minOrder
    ) {
      couponMessage = 'Coupon is not applicable';
      couponCode = '';
    } else if (coupon.firstOrderOnly && user) {
      const prior = await Order.countDocuments({
        user: user._id,
        'payment.status': { $ne: 'failed' },
        status: { $ne: 'cancelled' },
      });
      if (prior > 0) {
        couponMessage = 'Coupon is for first orders only';
        couponCode = '';
      }
    }

    if (couponCode) {
      if (coupon.type === 'percent') {
        discount = money((subtotal * coupon.value) / 100);
        if (coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);
      } else if (coupon.type === 'fixed') {
        discount = money(Math.min(coupon.value, subtotal));
      } else if (coupon.type === 'free_shipping') {
        freeShipping = true;
      }
      couponMessage = 'Coupon applied';
    }
  }

  const afterDiscount = money(Math.max(subtotal - discount, 0));
  let shipping = afterDiscount >= settings.freeShippingThreshold || freeShipping || afterDiscount === 0
    ? 0
    : settings.shippingFlat;
  const tax = money(afterDiscount * settings.taxRate);

  const samplesEligible = afterDiscount >= settings.sampleThreshold;
  const sampleProducts = samplesEligible
    ? await Product.find({
        productType: 'sample',
        status: 'active',
        _id: { $in: cart.sampleIds },
      }).limit(settings.sampleAllowance)
    : [];

  const sampleLines = sampleProducts.map((p) => {
    const v = p.variants[0];
    return {
      productId: p._id,
      name: p.name,
      slug: p.slug,
      brand: 'AROMA LANE',
      image: p.images?.[0]?.url || '',
      sku: v.sku,
      sizeLabel: v.sizeLabel,
      qty: 1,
      mrp: 0,
      price: 0,
      stock: v.stock,
      lineTotal: 0,
      discountPercent: 0,
      isSample: true,
    };
  });

  const availableSamples = await Product.find({ productType: 'sample', status: 'active' })
    .select('name slug images variants')
    .limit(20);

  const total = money(afterDiscount + shipping + tax);

  return {
    token: cart.token,
    items: lines,
    samples: sampleLines,
    availableSamples: availableSamples.map((p) => ({
      id: p._id,
      name: p.name,
      slug: p.slug,
      image: p.images?.[0]?.url || '',
    })),
    couponCode,
    couponMessage,
    samplesEligible,
    sampleAllowance: settings.sampleAllowance,
    sampleThreshold: settings.sampleThreshold,
    freeShippingThreshold: settings.freeShippingThreshold,
    summary: {
      subtotal,
      discount,
      shipping,
      tax,
      total,
      taxRate: settings.taxRate,
      codEnabled: settings.codEnabled,
      codAdvance: Math.min(settings.codAdvance, total),
    },
  };
}

export async function addItem(cart, { productId, sku, qty = 1 }) {
  const product = await Product.findById(productId);
  if (!product || product.status !== 'active') throw new AppError('Product not found', 404);
  if (product.productType === 'sample') throw new AppError('Samples are selected at checkout');
  const variant = product.variants.find((v) => v.sku === sku);
  if (!variant) throw new AppError('Variant not found');
  if (variant.stock < 1) throw new AppError('Out of stock');
  const existing = cart.items.find((i) => i.sku === sku);
  const nextQty = (existing?.qty || 0) + qty;
  if (nextQty > variant.stock) throw new AppError('Not enough stock');
  if (existing) existing.qty = nextQty;
  else cart.items.push({ product: product._id, sku, qty });
  await cart.save();
  return cart;
}

export async function mergeCarts(userCart, guestCart) {
  if (!guestCart || guestCart._id.equals(userCart._id)) return userCart;
  for (const item of guestCart.items) {
    const product = await Product.findById(item.product);
    const variant = product?.variants.find((v) => v.sku === item.sku);
    if (!variant || variant.stock < 1) continue;
    const existing = userCart.items.find((i) => i.sku === item.sku);
    const qty = Math.min((existing?.qty || 0) + item.qty, variant.stock);
    if (existing) existing.qty = qty;
    else userCart.items.push({ product: item.product, sku: item.sku, qty });
  }
  if (guestCart.couponCode && !userCart.couponCode) userCart.couponCode = guestCart.couponCode;
  await userCart.save();
  await Cart.deleteOne({ _id: guestCart._id });
  return userCart;
}
