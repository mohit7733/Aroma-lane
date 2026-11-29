import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/asyncHandler.js';
import { ROLES } from '../utils/permissions.js';

function signAccess(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpires,
  });
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function issueTokens(user) {
  const accessToken = signAccess(user);
  const refreshToken = jwt.sign({ sub: user._id.toString() }, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpires,
  });
  const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  user.refreshTokens.push({ hash: hashToken(refreshToken), expiresAt });
  if (user.refreshTokens.length > 5) user.refreshTokens = user.refreshTokens.slice(-5);
  await user.save();
  return { accessToken, refreshToken };
}

export function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    addresses: user.addresses,
  };
}

export async function registerUser({ name, email, password, phone, role = ROLES.CUSTOMER }) {
  if (!password || password.length < 8) throw new AppError('Password must be at least 8 characters');
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new AppError('Email already registered', 409);
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    phone: phone || '',
    passwordHash,
    role,
  });
  const tokens = await issueTokens(user);
  return { user: publicUser(user), ...tokens };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) throw new AppError('Invalid credentials', 401);
  if (user.status !== 'active') throw new AppError('Account disabled', 403);
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new AppError('Invalid credentials', 401);
  const tokens = await issueTokens(user);
  return { user: publicUser(user), ...tokens };
}

export async function refreshTokens(refreshToken) {
  let payload;
  try {
    payload = jwt.verify(refreshToken, env.jwtRefreshSecret);
  } catch {
    throw new AppError('Invalid refresh token', 401);
  }
  const user = await User.findById(payload.sub);
  if (!user) throw new AppError('Invalid refresh token', 401);
  const hash = hashToken(refreshToken);
  const found = user.refreshTokens.find((t) => t.hash === hash && t.expiresAt > new Date());
  if (!found) throw new AppError('Invalid refresh token', 401);
  user.refreshTokens = user.refreshTokens.filter((t) => t.hash !== hash);
  await user.save();
  return issueTokens(user).then((tokens) => ({ user: publicUser(user), ...tokens }));
}

export async function logoutUser(refreshToken) {
  if (!refreshToken) return;
  try {
    const payload = jwt.verify(refreshToken, env.jwtRefreshSecret);
    const user = await User.findById(payload.sub);
    if (!user) return;
    const hash = hashToken(refreshToken);
    user.refreshTokens = user.refreshTokens.filter((t) => t.hash !== hash);
    await user.save();
  } catch {
    /* ignore */
  }
}
