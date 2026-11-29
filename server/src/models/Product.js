import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true },
    barcode: { type: String, default: '' },
    sizeLabel: { type: String, required: true },
    mrp: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    weightGrams: { type: Number, default: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true },
    description: { type: String, default: '' },
    productType: {
      type: String,
      enum: ['perfume', 'gift_set', 'accessory', 'sample'],
      default: 'perfume',
    },
    gender: { type: String, enum: ['men', 'women', 'unisex'], default: 'unisex' },
    fragranceFamily: { type: String, default: '' },
    concentration: { type: String, default: 'EDP' },
    notes: {
      top: [String],
      heart: [String],
      base: [String],
    },
    longevity: { type: String, default: '' },
    sillage: { type: String, default: '' },
    seasons: [String],
    occasions: [String],
    images: [{ url: String, alt: String }],
    variants: {
      type: [variantSchema],
      validate: [(v) => v.length > 0, 'At least one variant is required'],
    },
    collections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Collection' }],
    related: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    bundleItems: [{ name: String, sizeLabel: String }],
    featured: { type: Boolean, default: false },
    bestseller: { type: Boolean, default: false },
    newArrival: { type: Boolean, default: false },
    status: { type: String, enum: ['draft', 'active'], default: 'active' },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ brand: 1, status: 1 });
productSchema.index({ gender: 1 });
productSchema.index({ fragranceFamily: 1 });
productSchema.index({ collections: 1 });
productSchema.index({ 'variants.sku': 1 }, { unique: true });
productSchema.index({ name: 'text', description: 'text' });

export const Product = mongoose.model('Product', productSchema);
