import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { User } from '../models/User.js';
import {
  loginUser,
  logoutUser,
  publicUser,
  refreshTokens,
  registerUser,
} from '../services/authService.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';

const router = Router();

router.post(
  '/register',
  validate(
    z.object({
      body: z.object({
        name: z.string().min(2),
        email: z.string().email(),
        password: z.string().min(8),
        phone: z.string().optional(),
      }),
    })
  ),
  asyncHandler(async (req, res) => {
    const data = await registerUser(req.validated.body);
    res.status(201).json(data);
  })
);

router.post(
  '/login',
  validate(
    z.object({
      body: z.object({
        email: z.string().email(),
        password: z.string().min(1),
      }),
    })
  ),
  asyncHandler(async (req, res) => {
    res.json(await loginUser(req.validated.body));
  })
);

router.post('/refresh', asyncHandler(async (req, res) => {
  res.json(await refreshTokens(req.body.refreshToken));
}));

router.post('/logout', asyncHandler(async (req, res) => {
  await logoutUser(req.body.refreshToken);
  res.json({ ok: true });
}));

router.get('/me', requireAuth, asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
}));

router.patch('/me', requireAuth, asyncHandler(async (req, res) => {
  if (req.body.name) req.user.name = req.body.name;
  if (req.body.phone !== undefined) req.user.phone = req.body.phone;
  await req.user.save();
  res.json({ user: publicUser(req.user) });
}));

router.post('/addresses', requireAuth, asyncHandler(async (req, res) => {
  const a = req.body;
  if (!a.line1 || !a.city || !a.state || !/^\d{6}$/.test(String(a.pincode || ''))) {
    throw new AppError('Valid address required');
  }
  if (a.isDefault) req.user.addresses.forEach((x) => { x.isDefault = false; });
  req.user.addresses.push(a);
  await req.user.save();
  res.status(201).json({ user: publicUser(req.user) });
}));

router.patch('/addresses/:id', requireAuth, asyncHandler(async (req, res) => {
  const addr = req.user.addresses.id(req.params.id);
  if (!addr) throw new AppError('Address not found', 404);
  Object.assign(addr, req.body);
  if (req.body.isDefault) {
    req.user.addresses.forEach((x) => {
      if (x._id.toString() !== addr._id.toString()) x.isDefault = false;
    });
  }
  await req.user.save();
  res.json({ user: publicUser(req.user) });
}));

router.delete('/addresses/:id', requireAuth, asyncHandler(async (req, res) => {
  req.user.addresses = req.user.addresses.filter((a) => a._id.toString() !== req.params.id);
  await req.user.save();
  res.json({ user: publicUser(req.user) });
}));

export default router;
