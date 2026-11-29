import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'store' },
    storeName: { type: String, default: 'AROMA LANE' },
    announcement: {
      type: String,
      default: 'Complimentary samples on orders above ₹2,000 · Free shipping above ₹999',
    },
    shippingFlat: { type: Number, default: 99 },
    freeShippingThreshold: { type: Number, default: 999 },
    taxRate: { type: Number, default: 0.18 },
    codEnabled: { type: Boolean, default: true },
    codAdvance: { type: Number, default: 250 },
    sampleThreshold: { type: Number, default: 2000 },
    sampleAllowance: { type: Number, default: 2 },
    lowStockThreshold: { type: Number, default: 5 },
    supportEmail: { type: String, default: 'hello@aromalane.com' },
    supportPhone: { type: String, default: '+91 98765 43210' },
    footerBlurb: { type: String, default: '' },
    arabicLine: { type: String, default: 'عطور فاخرة' },
    trustItems: { type: [String], default: undefined },
    home: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    productPage: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    testimonials: [
      {
        name: String,
        quote: String,
        rating: Number,
      },
    ],
  },
  { timestamps: true }
);

export const Settings = mongoose.model('Settings', settingsSchema);

export async function getSettings() {
  let doc = await Settings.findOne({ key: 'store' });
  if (!doc) doc = await Settings.create({ key: 'store' });
  return doc;
}
