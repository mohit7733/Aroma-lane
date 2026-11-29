import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

const clientUrls = [
  ...new Set(
    [
      'http://localhost:5173',
      'https://aroma-lane.vercel.app',
      ...(process.env.CLIENT_URL || '').split(','),
    ]
      .map((url) => url.trim().replace(/\/$/, ''))
      .filter(Boolean)
  ),
];

export const env = {
  port: Number(process.env.PORT || 5000),
  clientUrl: clientUrls[0],
  clientUrls,
  mongoUri: process.env.MONGO_URI || '',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-me-please',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-me-please',
  jwtAccessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
  jwtRefreshExpires: process.env.JWT_REFRESH_EXPIRES || '14d',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@aromalane.com',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || 'Admin@AromaLane1',
};
