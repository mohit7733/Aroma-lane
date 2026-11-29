import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema(
  {
    token: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        sku: { type: String, required: true },
        qty: { type: Number, required: true, min: 1 },
      },
    ],
    couponCode: { type: String, default: '' },
    sampleIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  },
  { timestamps: true }
);

export const Cart = mongoose.model('Cart', cartSchema);
