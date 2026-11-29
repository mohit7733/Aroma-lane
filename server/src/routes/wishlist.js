import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { Product } from '../models/Product.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { serializeProduct } from '../services/productQuery.js';
import mongoose from 'mongoose';

const wishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  },
  { timestamps: true }
);

const Wishlist = mongoose.models.Wishlist || mongoose.model('Wishlist', wishlistSchema);

const router = Router();

router.get('/', requireAuth, asyncHandler(async (req, res) => {
  const doc = await Wishlist.findOne({ user: req.user._id }).populate({
    path: 'products',
    populate: { path: 'brand', select: 'name slug' },
  });
  res.json({
    products: (doc?.products || []).filter((p) => p.status === 'active').map((p) => serializeProduct(p)),
  });
}));

router.post('/:productId', requireAuth, asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new AppError('Product not found', 404);
  let doc = await Wishlist.findOne({ user: req.user._id });
  if (!doc) doc = await Wishlist.create({ user: req.user._id, products: [] });
  const id = product._id.toString();
  const idx = doc.products.findIndex((p) => p.toString() === id);
  if (idx >= 0) doc.products.splice(idx, 1);
  else doc.products.push(product._id);
  await doc.save();
  res.json({ wishlisted: idx < 0, count: doc.products.length });
}));

export default router;
