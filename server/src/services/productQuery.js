import { Brand } from '../models/Brand.js';
import { Collection } from '../models/Collection.js';
import { Product } from '../models/Product.js';
import { discountPercent } from '../utils/slugify.js';

export function serializeProduct(product, { full = false } = {}) {
  const variants = product.variants || [];
  const available = variants.filter((v) => v.stock > 0);
  const from = available[0] || variants[0];
  const base = {
    id: product._id,
    name: product.name,
    slug: product.slug,
    brand: product.brand
      ? { id: product.brand._id || product.brand, name: product.brand.name, slug: product.brand.slug }
      : null,
    productType: product.productType,
    gender: product.gender,
    fragranceFamily: product.fragranceFamily,
    concentration: product.concentration,
    images: product.images,
    featured: product.featured,
    bestseller: product.bestseller,
    newArrival: product.newArrival,
    ratingAvg: product.ratingAvg,
    ratingCount: product.ratingCount,
    fromPrice: from?.price ?? 0,
    fromMrp: from?.mrp ?? 0,
    discountPercent: from ? discountPercent(from.mrp, from.price) : 0,
    inStock: available.length > 0,
    defaultSku: available[0]?.sku || from?.sku,
  };

  if (!full) return base;

  return {
    ...base,
    description: product.description,
    notes: product.notes,
    longevity: product.longevity,
    sillage: product.sillage,
    seasons: product.seasons,
    occasions: product.occasions,
    variants,
    bundleItems: product.bundleItems,
    collections: product.collections,
    related: (product.related || []).map((r) => (r.slug ? serializeProduct(r) : r)),
  };
}

export async function queryProducts(query = {}) {
  const {
    q,
    brand,
    collection,
    gender,
    family,
    concentration,
    size,
    minPrice,
    maxPrice,
    inStock,
    type,
    featured,
    bestseller,
    newArrival,
    sort = 'featured',
    page = 1,
    limit = 12,
  } = query;

  const filter = { status: 'active' };

  if (q) filter.$text = { $search: q };
  if (gender) filter.gender = gender;
  if (family) filter.fragranceFamily = new RegExp(`^${family}$`, 'i');
  if (concentration) filter.concentration = new RegExp(`^${concentration}$`, 'i');
  if (type) filter.productType = type;
  if (featured === 'true' || featured === true) filter.featured = true;
  if (bestseller === 'true' || bestseller === true) filter.bestseller = true;
  if (newArrival === 'true' || newArrival === true) filter.newArrival = true;

  if (brand) {
    const b = await Brand.findOne({ $or: [{ slug: brand }, { _id: brand.match?.(/^[a-f0-9]{24}$/i) ? brand : null }] });
    if (b) filter.brand = b._id;
    else filter.brand = null;
  }

  if (collection) {
    const c = await Collection.findOne({ slug: collection });
    if (c) filter.collections = c._id;
    else filter.collections = null;
  }

  if (size) filter['variants.sizeLabel'] = new RegExp(size, 'i');

  if (minPrice || maxPrice || inStock === 'true' || inStock === true) {
    filter.variants = {
      $elemMatch: {
        ...(minPrice ? { price: { $gte: Number(minPrice) } } : {}),
        ...(maxPrice ? { price: { ...(minPrice ? { $gte: Number(minPrice) } : {}), $lte: Number(maxPrice) } } : {}),
        ...(inStock === 'true' || inStock === true ? { stock: { $gt: 0 } } : {}),
      },
    };
    // merge size into elemMatch when both present
    if (size) {
      filter.variants.$elemMatch.sizeLabel = new RegExp(size, 'i');
      delete filter['variants.sizeLabel'];
    }
  }

  let sortSpec = { featured: -1, createdAt: -1 };
  switch (sort) {
    case 'price-asc':
      sortSpec = { 'variants.price': 1 };
      break;
    case 'price-desc':
      sortSpec = { 'variants.price': -1 };
      break;
    case 'newest':
      sortSpec = { createdAt: -1 };
      break;
    case 'rating':
      sortSpec = { ratingAvg: -1 };
      break;
    case 'bestselling':
      sortSpec = { bestseller: -1, ratingCount: -1 };
      break;
    case 'name-asc':
      sortSpec = { name: 1 };
      break;
    case 'name-desc':
      sortSpec = { name: -1 };
      break;
    default:
      break;
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const lim = Math.min(48, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * lim;

  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter).populate('brand', 'name slug').sort(sortSpec).skip(skip).limit(lim),
  ]);

  return {
    total,
    page: pageNum,
    pages: Math.ceil(total / lim) || 1,
    products: products.map((p) => serializeProduct(p)),
  };
}
