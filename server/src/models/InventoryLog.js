import mongoose from 'mongoose';

const inventoryLogSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    sku: String,
    delta: Number,
    reason: String,
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: { createdAt: 'at', updatedAt: false } }
);

export const InventoryLog = mongoose.model('InventoryLog', inventoryLogSchema);
