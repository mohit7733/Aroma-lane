import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError, asyncHandler } from '../utils/asyncHandler.js';
import { can, isStaff } from '../utils/permissions.js';

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();
  try {
    const payload = jwt.verify(token, env.jwtAccessSecret);
    const user = await User.findById(payload.sub);
    if (user && user.status === 'active') req.user = user;
  } catch {
    /* ignore invalid token for optional auth */
  }
  next();
});

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new AppError('Authentication required', 401);
  let payload;
  try {
    payload = jwt.verify(token, env.jwtAccessSecret);
  } catch {
    throw new AppError('Invalid or expired token', 401);
  }
  const user = await User.findById(payload.sub);
  if (!user || user.status !== 'active') throw new AppError('Account unavailable', 401);
  req.user = user;
  next();
});

export const requirePermission = (permission) =>
  asyncHandler(async (req, _res, next) => {
    if (!req.user) throw new AppError('Authentication required', 401);
    if (!can(req.user.role, permission)) throw new AppError('Forbidden', 403);
    next();
  });

export const requireStaff = asyncHandler(async (req, _res, next) => {
  if (!req.user || !isStaff(req.user.role)) throw new AppError('Forbidden', 403);
  next();
});
