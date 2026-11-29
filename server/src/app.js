import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import catalogRoutes from './routes/catalog.js';
import cartRoutes from './routes/cart.js';
import checkoutRoutes from './routes/checkout.js';
import wishlistRoutes from './routes/wishlist.js';
import adminRoutes from './routes/admin.js';
import { Product } from './models/Product.js';
import { Collection } from './models/Collection.js';
import { Brand } from './models/Brand.js';
import { Page } from './models/Page.js';

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.clientUrls.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    exposedHeaders: ['x-cart-token'],
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 800,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get('/api/health', (_req, res) => res.json({ ok: true, brand: 'AROMA LANE' }));

app.use('/api/auth', authRoutes);
app.use('/api', catalogRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api', checkoutRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/sitemap.xml', async (_req, res) => {
  const [products, collections, brands, pages] = await Promise.all([
    Product.find({ status: 'active' }).select('slug updatedAt'),
    Collection.find({ status: 'active' }).select('slug updatedAt'),
    Brand.find({ status: 'active' }).select('slug updatedAt'),
    Page.find({ status: 'active' }).select('slug updatedAt'),
  ]);
  const base = env.clientUrl;
  const urls = [
    '',
    ...products.map((p) => `/products/${p.slug}`),
    ...collections.map((c) => `/collections/${c.slug}`),
    ...brands.map((b) => `/brands/${b.slug}`),
    ...pages.map((p) => `/pages/${p.slug}`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `<url><loc>${base}${u}</loc></url>`)
    .join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
});

app.use(errorHandler);

export default app;
