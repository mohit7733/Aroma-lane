import mongoose from 'mongoose';
import { ROLES } from '../utils/permissions.js';

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, default: 'Home' },
    name: String,
    phone: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    pincode: String,
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.CUSTOMER,
    },
    status: { type: String, enum: ['active', 'disabled'], default: 'active' },
    addresses: [addressSchema],
    refreshTokens: [
      {
        hash: String,
        expiresAt: Date,
      },
    ],
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
