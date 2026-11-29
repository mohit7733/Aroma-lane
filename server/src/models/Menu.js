import mongoose from 'mongoose';

const menuSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true },
    items: [
      {
        label: String,
        href: String,
        children: [{ label: String, href: String }],
      },
    ],
  },
  { timestamps: true }
);

export const Menu = mongoose.model('Menu', menuSchema);
