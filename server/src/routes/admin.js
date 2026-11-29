import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { requireAuth, requirePermission, requireStaff } from '../middleware/auth.js';
import { Banner } from '../models/Banner.js';
import { Brand } from '../models/Brand.js';
import { Collection } from '../models/Collection.js';
import { Coupon } from '../models/Coupon.js';
import { Faq } from '../models/Faq.js';
import { InventoryLog } from '../models/InventoryLog.js';
import { Order } from '../models/Order.js';
import { Page } from '../models/Page.js';
import { Product } from '../models/Product.js';
import { Review } from '../models/Review.js';
import { Menu } from '../models/Menu.js';
import { Settings, getSettings } from '../models/Settings.js';
import { publicStore } from '../models/storeContent.js';
import { Contact, Newsletter } from '../models/Contact.js';
import { User } from '../models/User.js';
import { registerUser } from '../services/authService.js';
import { slugify } from '../utils/slugify.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { ROLES } from '../utils/permissions.js';

const router = Router();
router.use(requireAuth, requireStaff);

router.get('/stats', requirePermission('dashboard'), asyncHandler(async (req, res) => {
  const from = req.query.from ? new Date(req.query.from) : new Date(Date.now() - 30 * 86400000);
  const to = req.query.to ? new Date(req.query.to) : new Date();
  const match = { createdAt: { $gte: from, $lte: to }, status: { $ne: 'cancelled' }, 'payment.status': 'paid' };

  const [revenueAgg, orders, customers, products, pending, processing, completed, cancelled, lowStock, recent, top] =
    await Promise.all([
      Order.aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } }]),
      Order.countDocuments(),
      User.countDocuments({ role: ROLES.CUSTOMER }),
      Product.countDocuments({ status: 'active' }),
      Order.countDocuments({ status: 'pending' }),
      Order.countDocuments({ status: { $in: ['confirmed', 'processing'] } }),
      Order.countDocuments({ status: 'delivered' }),
      Order.countDocuments({ status: 'cancelled' }),
      Product.find({ status: 'active', 'variants.stock': { $lte: 5, $gt: 0 } }).limit(20),
      Order.find().sort('-createdAt').limit(8),
      Order.aggregate([
        { $match: match },
        { $unwind: '$items' },
        { $match: { 'items.isSample': false } },
        { $group: { _id: '$items.name', qty: { $sum: '$items.qty' }, revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } } } },
        { $sort: { qty: -1 } },
        { $limit: 8 },
      ]),
    ]);

  const outOfStock = await Product.find({ status: 'active', variants: { $not: { $elemMatch: { stock: { $gt: 0 } } } } }).limit(20);

  res.json({
    revenue: revenueAgg[0]?.total || 0,
    paidOrders: revenueAgg[0]?.count || 0,
    orders,
    customers,
    products,
    pending,
    processing,
    completed,
    cancelled,
    lowStock,
    outOfStock,
    recentOrders: recent,
    topSelling: top,
    from,
    to,
  });
}));

router.get('/products', requirePermission('products'), asyncHandler(async (req, res) => {
  const products = await Product.find()
    .populate('brand', 'name slug')
    .populate('collections', 'name slug')
    .sort('-updatedAt');
  res.json({ products });
}));

router.post('/products', requirePermission('products'), asyncHandler(async (req, res) => {
  const data = { ...req.body };
  data.slug = data.slug || slugify(data.name);
  const product = await Product.create(data);
  res.status(201).json({ product });
}));

router.patch('/products/:id', requirePermission('products'), asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) throw new AppError('Not found', 404);
  res.json({ product });
}));

router.delete('/products/:id', requirePermission('products'), asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { status: 'draft' }, { new: true });
  if (!product) throw new AppError('Not found', 404);
  res.json({ product });
}));

const crud = (Model, permission, { softDelete = false } = {}) => {
  const r = Router();
  r.get('/', requirePermission(permission), asyncHandler(async (_req, res) => {
    res.json({ items: await Model.find().sort('-updatedAt') });
  }));
  r.post('/', requirePermission(permission), asyncHandler(async (req, res) => {
    const data = { ...req.body };
    if (!data.slug && data.name) data.slug = slugify(data.name);
    if (!data.slug && data.code) data.code = String(data.code).toUpperCase();
    const item = await Model.create(data);
    res.status(201).json({ item });
  }));
  r.patch('/:id', requirePermission(permission), asyncHandler(async (req, res) => {
    const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) throw new AppError('Not found', 404);
    res.json({ item });
  }));
  r.delete('/:id', requirePermission(permission), asyncHandler(async (req, res) => {
    if (softDelete) {
      const item = await Model.findByIdAndUpdate(req.params.id, { status: 'draft', active: false }, { new: true });
      if (!item) throw new AppError('Not found', 404);
      return res.json({ item });
    }
    await Model.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  }));
  return r;
};

router.use('/brands', crud(Brand, 'brands', { softDelete: true }));
router.use('/collections', crud(Collection, 'collections', { softDelete: true }));
router.use('/coupons', crud(Coupon, 'coupons'));
router.use('/banners', crud(Banner, 'cms'));
router.use('/pages', crud(Page, 'cms', { softDelete: true }));
router.use('/faqs', crud(Faq, 'cms'));

router.get('/orders', requirePermission('orders_read'), asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const orders = await Order.find(filter).sort('-createdAt').limit(100);
  res.json({ orders });
}));

router.patch('/orders/:id', requirePermission('orders'), asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Not found', 404);
  if (req.body.status) {
    order.status = req.body.status;
    order.timeline.push({ status: req.body.status, note: req.body.note || '', at: new Date() });
  }
  if (req.body.trackingNumber !== undefined) order.trackingNumber = req.body.trackingNumber;
  if (req.body.carrier !== undefined) order.carrier = req.body.carrier;
  if (req.body.notes !== undefined) order.notes = req.body.notes;
  if (req.body.refund) {
    order.refund = { ...order.refund.toObject?.() || order.refund, ...req.body.refund };
  }
  await order.save();
  res.json({ order });
}));

router.get('/customers', requirePermission('customers_read'), asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  const filter = { role: ROLES.CUSTOMER };
  if (q) filter.$or = [{ email: new RegExp(q, 'i') }, { name: new RegExp(q, 'i') }, { phone: new RegExp(q, 'i') }];
  const customers = await User.find(filter).select('-passwordHash -refreshTokens').sort('-createdAt');
  res.json({ customers });
}));

router.patch('/customers/:id', requirePermission('customers'), asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id);
  if (!customer || customer.role !== ROLES.CUSTOMER) throw new AppError('Not found', 404);
  if (req.body.status) customer.status = req.body.status;
  await customer.save();
  res.json({ customer });
}));

router.post('/inventory', requirePermission('inventory'), asyncHandler(async (req, res) => {
  const { sku, stock, reason } = req.body;
  const product = await Product.findOne({ 'variants.sku': sku });
  if (!product) throw new AppError('SKU not found', 404);
  const variant = product.variants.find((v) => v.sku === sku);
  const delta = Number(stock) - variant.stock;
  variant.stock = Number(stock);
  await product.save();
  await InventoryLog.create({
    product: product._id,
    sku,
    delta,
    reason: reason || 'manual adjustment',
    admin: req.user._id,
  });
  res.json({ product });
}));

router.get('/reviews', requirePermission('reviews'), asyncHandler(async (_req, res) => {
  const reviews = await Review.find()
    .populate('product', 'name images slug')
    .populate('user', 'name email')
    .sort('-createdAt');
  res.json({ reviews });
}));

router.patch('/reviews/:id', requirePermission('reviews'), asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError('Not found', 404);
  if (req.body.status) review.status = req.body.status;
  if (req.body.featured !== undefined) review.featured = req.body.featured;
  await review.save();

  if (req.body.status === 'approved' || req.body.status === 'rejected') {
    const approved = await Review.find({ product: review.product, status: 'approved' });
    const avg = approved.length
      ? approved.reduce((s, r) => s + r.rating, 0) / approved.length
      : 0;
    await Product.findByIdAndUpdate(review.product, {
      ratingAvg: Math.round(avg * 10) / 10,
      ratingCount: approved.length,
    });
  }
  res.json({ review });
}));

router.get('/settings', requirePermission('settings'), asyncHandler(async (_req, res) => {
  const settings = await getSettings();
  res.json({ settings, content: publicStore(settings) });
}));

router.patch('/settings', requirePermission('settings'), asyncHandler(async (req, res) => {
  const settings = await getSettings();
  const skip = new Set(['_id', 'id', 'key', '__v', 'createdAt', 'updatedAt']);
  for (const [key, value] of Object.entries(req.body || {})) {
    if (skip.has(key)) continue;
    settings.set(key, value);
    if (['home', 'productPage', 'trustItems', 'testimonials'].includes(key)) settings.markModified(key);
  }
  await settings.save();
  res.json({ settings, content: publicStore(settings) });
}));

router.get('/menus', requirePermission('cms'), asyncHandler(async (_req, res) => {
  const menus = await Menu.find({ key: { $in: ['header', 'footer'] } });
  res.json({
    header: menus.find((m) => m.key === 'header')?.items || [],
    footer: menus.find((m) => m.key === 'footer')?.items || [],
  });
}));

router.put('/menus/:key', requirePermission('cms'), asyncHandler(async (req, res) => {
  if (!['header', 'footer'].includes(req.params.key)) throw new AppError('Unknown menu');
  const items = (Array.isArray(req.body.items) ? req.body.items : []).map((item) => ({
    label: String(item.label || '').trim(),
    href: String(item.href || '').trim(),
    children: (item.children || [])
      .map((child) => ({ label: String(child.label || '').trim(), href: String(child.href || '').trim() }))
      .filter((child) => child.label && child.href),
  })).filter((item) => item.label && item.href);
  const menu = await Menu.findOneAndUpdate(
    { key: req.params.key },
    { key: req.params.key, items },
    { upsert: true, new: true }
  );
  res.json({ items: menu.items });
}));

router.get('/newsletter', requirePermission('cms'), asyncHandler(async (_req, res) => {
  const subscribers = await Newsletter.find().sort('-createdAt');
  res.json({ subscribers });
}));

router.delete('/newsletter/:id', requirePermission('cms'), asyncHandler(async (req, res) => {
  await Newsletter.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

router.get('/contacts', requirePermission('cms'), asyncHandler(async (_req, res) => {
  const contacts = await Contact.find().sort('-createdAt');
  res.json({ contacts });
}));

router.patch('/contacts/:id', requirePermission('cms'), asyncHandler(async (req, res) => {
  const contact = await Contact.findByIdAndUpdate(req.params.id, { status: req.body.status || 'read' }, { new: true });
  if (!contact) throw new AppError('Not found', 404);
  res.json({ contact });
}));

router.delete('/contacts/:id', requirePermission('cms'), asyncHandler(async (req, res) => {
  await Contact.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

router.get('/staff', requirePermission('staff'), asyncHandler(async (_req, res) => {
  const staff = await User.find({ role: { $ne: ROLES.CUSTOMER } }).select('-passwordHash -refreshTokens');
  res.json({ staff });
}));

router.post('/staff', requirePermission('staff'), asyncHandler(async (req, res) => {
  const role = req.body.role;
  if (!role || role === ROLES.CUSTOMER) throw new AppError('Invalid staff role');
  const data = await registerUser({ ...req.body, role });
  res.status(201).json(data);
}));

router.patch('/staff/:id', requirePermission('staff'), asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role === ROLES.CUSTOMER) throw new AppError('Not found', 404);
  if (req.body.role) user.role = req.body.role;
  if (req.body.status) user.status = req.body.status;
  if (req.body.password) user.passwordHash = await bcrypt.hash(req.body.password, 10);
  await user.save();
  res.json({ ok: true });
}));

export default router;
