import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    placement: { type: String, enum: ['hero', 'promo', 'story'], default: 'hero' },
    eyebrow: String,
    title: String,
    subtitle: String,
    ctaLabel: String,
    href: String,
    image: String,
    sort: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Banner = mongoose.model('Banner', bannerSchema);
