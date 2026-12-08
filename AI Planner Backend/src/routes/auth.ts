import bcrypt from 'bcryptjs';
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env';
import { asyncHandler } from '../middleware/error';
import { requireAuth } from '../middleware/auth';
import { User, type IUser } from '../models/User';
import { loginSchema, refreshSchema, registerSchema } from '../schemas';
import { AppError } from '../utils';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many attempts. Try again in a few minutes.' } });

function issue(user: IUser & { _id: unknown }) {
  const id = String(user._id);
  const accessToken = jwt.sign({ sub: id }, env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ sub: id, v: user.tokenVersion }, env.JWT_REFRESH_SECRET, { expiresIn: '30d' });
  return { user: { id, name: user.name, email: user.email }, accessToken, refreshToken };
}

router.post('/register', limiter, asyncHandler(async (req, res) => {
  const { name, email, password } = registerSchema.parse(req.body);
  if (await User.exists({ email })) throw new AppError(409, 'An account with this email already exists. Sign in instead.');
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
  res.status(201).json(issue(user));
}));

router.post('/login', limiter, asyncHandler(async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const user = await User.findOne({ email });
  // Same message for unknown email and wrong password, so accounts cannot be probed.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new AppError(401, 'Email or password is incorrect.');
  res.json(issue(user));
}));

router.post('/refresh', limiter, asyncHandler(async (req, res) => {
  const { refreshToken } = refreshSchema.parse(req.body);
  let payload: { sub: string; v: number };
  try {
    payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { sub: string; v: number };
  } catch {
    throw new AppError(401, 'Your session has expired. Sign in again.');
  }
  const user = await User.findById(payload.sub);
  if (!user || user.tokenVersion !== payload.v) throw new AppError(401, 'Your session has expired. Sign in again.');
  res.json(issue(user));
}));

router.post('/logout', requireAuth, asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.userId }, { $inc: { tokenVersion: 1 } }); // revokes all refresh tokens
  res.status(204).end();
}));

router.get('/me', requireAuth, asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new AppError(401, 'Sign in to continue.');
  res.json({ id: user.id, name: user.name, email: user.email });
}));

export default router;
