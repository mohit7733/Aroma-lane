import { Router } from 'express';
import { Brand } from '../models/Brand.js';
import { Collection } from '../models/Collection.js';
import { Product } from '../models/Product.js';
import { Review } from '../models/Review.js';
import { Banner } from '../models/Banner.js';
import { Menu } from '../models/Menu.js';
import { Page } from '../models/Page.js';
import { Faq } from '../models/Faq.js';
import { Contact, Newsletter } from '../models/Contact.js';
import { getSettings } from '../models/Settings.js';
import { publicStore } from '../models/storeContent.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { queryProducts, serializeProduct } from '../services/productQuery.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';

const router = Router();

router.get('/cms/home', asyncHandler(async (_req, res) => {
  const [
    banners,
    settings,
    featured,
    bestsellers,
    newArrivals,
    giftSets,
    forHer,
    forHim,
    brands,
    collections,
    scentFamilies,
    stories,
  ] = await Promise.all([
    Banner.find({ active: true }).sort('sort'),
    getSettings(),
    Product.find({ status: 'active', featured: true }).populate('brand', 'name slug').limit(8),
    Product.find({ status: 'active', bestseller: true }).populate('brand', 'name slug').limit(8),
    Product.find({ status: 'active', newArrival: true }).populate('brand', 'name slug').limit(8),
    Product.find({ status: 'active', productType: 'gift_set' }).populate('brand', 'name slug').limit(6),
    Product.find({ status: 'active', gender: 'women' }).populate('brand', 'name slug').sort('-ratingCount').limit(4),
    Product.find({ status: 'active', gender: 'men' }).populate('brand', 'name slug').sort('-ratingCount').limit(4),
    Brand.find({ status: 'active' }).sort('sort').limit(12),
    Collection.find({ status: 'active', featured: true }).sort('sort').limit(10),
    Collection.find({ status: 'active', kind: 'family' }).sort('sort name'),
    Banner.find({ active: true, placement: 'story' }).sort('sort'),
  ]);

  res.json({
    announcement: settings.announcement,
    storeName: settings.storeName,
    supportEmail: settings.supportEmail,
    supportPhone: settings.supportPhone,
    freeShippingThreshold: settings.freeShippingThreshold,
    sampleThreshold: settings.sampleThreshold,
    banners: banners.filter((b) => b.placement === 'hero' || b.placement === 'promo'),
    stories,
    featuredCollections: collections,
    scentFamilies,
    brands,
    featured: featured.map((p) => serializeProduct(p)),
    bestsellers: bestsellers.map((p) => serializeProduct(p)),
    newArrivals: newArrivals.map((p) => serializeProduct(p)),
    giftSets: giftSets.map((p) => serializeProduct(p)),
    forHer: forHer.map((p) => serializeProduct(p)),
    forHim: forHim.map((p) => serializeProduct(p)),
    testimonials: settings.testimonials,
    content: publicStore(settings),
  });
}));

router.get('/cms/store', asyncHandler(async (_req, res) => {
  res.json({ store: publicStore(await getSettings()) });
}));

router.get('/menus', asyncHandler(async (_req, res) => {
  const menus = await Menu.find();
  res.json({
    header: menus.find((m) => m.key === 'header')?.items || [],
    footer: menus.find((m) => m.key === 'footer')?.items || [],
  });
}));

router.get('/products', asyncHandler(async (req, res) => {
  res.json(await queryProducts(req.query));
}));

router.get('/products/:slug', asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, status: 'active' })
    .populate('brand', 'name slug description')
    .populate('collections', 'name slug')
    .populate({ path: 'related', populate: { path: 'brand', select: 'name slug' } });
  if (!product) throw new AppError('Product not found', 404);
  res.json({ product: serializeProduct(product, { full: true }) });
}));

router.get('/products/:slug/reviews', asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug });
  if (!product) throw new AppError('Product not found', 404);
  const reviews = await Review.find({ product: product._id, status: 'approved' })
    .populate('user', 'name')
    .sort('-createdAt');
  res.json({ reviews });
}));

router.post('/products/:slug/reviews', requireAuth, asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug });
  if (!product) throw new AppError('Product not found', 404);
  const review = await Review.create({
    product: product._id,
    user: req.user._id,
    rating: Number(req.body.rating),
    title: req.body.title || '',
    body: req.body.body || '',
    longevity: req.body.longevity || '',
    sillage: req.body.sillage || '',
  });
  res.status(201).json({ review });
}));

router.get('/search/suggest', asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json({ suggestions: [] });
  const products = await Product.find({
    status: 'active',
    name: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'),
  })
    .select('name slug images')
    .limit(6);
  res.json({
    suggestions: products.map((p) => ({
      name: p.name,
      slug: p.slug,
      image: p.images?.[0]?.url || '',
    })),
  });
}));

router.get('/brands', asyncHandler(async (_req, res) => {
  const brands = await Brand.find({ status: 'active' }).sort('sort name');
  res.json({ brands });
}));

router.get('/brands/:slug', asyncHandler(async (req, res) => {
  const brand = await Brand.findOne({ slug: req.params.slug, status: 'active' });
  if (!brand) throw new AppError('Brand not found', 404);
  const result = await queryProducts({ ...req.query, brand: brand.slug });
  res.json({ brand, ...result });
}));

router.get('/collections', asyncHandler(async (_req, res) => {
  const collections = await Collection.find({ status: 'active' }).sort('sort name');
  res.json({ collections });
}));

router.get('/collections/:slug', asyncHandler(async (req, res) => {
  const collection = await Collection.findOne({ slug: req.params.slug, status: 'active' });
  if (!collection) throw new AppError('Collection not found', 404);
  const result = await queryProducts({ ...req.query, collection: collection.slug });
  res.json({ collection, ...result });
}));

router.get('/pages/:slug', asyncHandler(async (req, res) => {
  const page = await Page.findOne({ slug: req.params.slug, status: 'active' });
  if (!page) throw new AppError('Page not found', 404);
  res.json({ page });
}));

router.get('/faqs', asyncHandler(async (_req, res) => {
  const faqs = await Faq.find({ active: true }).sort('sort');
  res.json({ faqs });
}));

router.post('/contact', asyncHandler(async (req, res) => {
  if (!req.body.name || !req.body.email || !req.body.message) {
    throw new AppError('Name, email and message are required');
  }
  await Contact.create(req.body);
  res.status(201).json({ ok: true });
}));

router.post('/newsletter', asyncHandler(async (req, res) => {
  if (!req.body.email) throw new AppError('Email required');
  await Newsletter.updateOne(
    { email: req.body.email.toLowerCase() },
    { email: req.body.email.toLowerCase() },
    { upsert: true }
  );
  res.status(201).json({ ok: true });
}));

router.get('/track', asyncHandler(async (req, res) => {
  const { orderNumber, phone } = req.query;
  if (!orderNumber || !phone) throw new AppError('Order number and phone required');
  const { Order } = await import('../models/Order.js');
  const order = await Order.findOne({ orderNumber: String(orderNumber).toUpperCase() });
  if (!order || order.contact.phone !== String(phone)) throw new AppError('Order not found', 404);
  res.json({
    orderNumber: order.orderNumber,
    status: order.status,
    trackingNumber: order.trackingNumber,
    carrier: order.carrier,
    timeline: order.timeline,
    items: order.items.map((i) => ({ name: i.name, sizeLabel: i.sizeLabel, qty: i.qty })),
  });
}));

// silence unused
void optionalAuth;

export default router;
