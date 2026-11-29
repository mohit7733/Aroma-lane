import mongoose from 'mongoose';

const collectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    kind: {
      type: String,
      enum: ['category', 'campaign', 'gender', 'family', 'gift', 'sale'],
      default: 'category',
    },
    featured: { type: Boolean, default: false },
    sort: { type: Number, default: 0 },
    seoTitle: String,
    seoDescription: String,
    status: { type: String, enum: ['active', 'draft'], default: 'active' },
  },
  { timestamps: true }
);

export const Collection = mongoose.model('Collection', collectionSchema);
