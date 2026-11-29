import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { Cart } from '../models/Cart.js';
import { getSettings } from '../models/Settings.js';
import {
  addItem,
  getOrCreateCart,
  mergeCarts,
  priceCart,
} from '../services/cartService.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';

const router = Router();

router.use(optionalAuth);

router.get('/', asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req);
  const priced = await priceCart(cart, req.user);
  res.setHeader('x-cart-token', cart.token);
  res.json(priced);
}));

router.post('/items', asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req);
  await addItem(cart, {
    productId: req.body.productId,
    sku: req.body.sku,
    qty: Number(req.body.qty || 1),
  });
  const priced = await priceCart(cart, req.user);
  res.setHeader('x-cart-token', cart.token);
  res.status(201).json(priced);
}));

router.patch('/items/:sku', asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req);
  const item = cart.items.find((i) => i.sku === req.params.sku);
  if (!item) throw new AppError('Item not found', 404);
  const qty = Number(req.body.qty);
  if (qty <= 0) cart.items = cart.items.filter((i) => i.sku !== req.params.sku);
  else item.qty = qty;
  await cart.save();
  res.json(await priceCart(cart, req.user));
}));

router.delete('/items/:sku', asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req);
  cart.items = cart.items.filter((i) => i.sku !== req.params.sku);
  await cart.save();
  res.json(await priceCart(cart, req.user));
}));

router.post('/coupon', asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req);
  cart.couponCode = String(req.body.code || '').trim().toUpperCase();
  await cart.save();
  res.json(await priceCart(cart, req.user));
}));

router.post('/samples', asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req);
  const settings = await getSettings();
  const ids = Array.isArray(req.body.sampleIds) ? req.body.sampleIds.slice(0, settings.sampleAllowance) : [];
  cart.sampleIds = ids;
  await cart.save();
  res.json(await priceCart(cart, req.user));
}));

router.post('/merge', requireAuth, asyncHandler(async (req, res) => {
  const guestToken = req.headers['x-cart-token'];
  let userCart = await Cart.findOne({ user: req.user._id });
  if (!userCart) {
    userCart = await getOrCreateCart(req);
    userCart.user = req.user._id;
    await userCart.save();
  }
  if (guestToken) {
    const guest = await Cart.findOne({ token: guestToken, user: null });
    if (guest) await mergeCarts(userCart, guest);
  }
  res.json(await priceCart(userCart, req.user));
}));

export default router;
