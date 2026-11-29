import mongoose from 'mongoose';

const brandSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    logo: { type: String, default: '' },
    banner: { type: String, default: '' },
    seoTitle: String,
    seoDescription: String,
    status: { type: String, enum: ['active', 'draft'], default: 'active' },
    sort: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Brand = mongoose.model('Brand', brandSchema);
