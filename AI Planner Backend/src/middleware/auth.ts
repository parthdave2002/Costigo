import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils';

const read = (header?: string) => {
  if (!header?.startsWith('Bearer ')) return undefined;
  try {
    return (jwt.verify(header.slice(7), env.JWT_ACCESS_SECRET) as { sub: string }).sub;
  } catch {
    return null; // present but invalid or expired
  }
};

export const requireAuth: RequestHandler = (req, _res, next) => {
  const sub = read(req.headers.authorization);
  if (!sub) throw new AppError(401, 'Sign in to continue. Your session may have expired.');
  req.userId = sub;
  next();
};

/** Anonymous users can still generate a trip; signed-in users get it saved automatically. */
export const optionalAuth: RequestHandler = (req, _res, next) => {
  const sub = read(req.headers.authorization);
  if (sub === null) throw new AppError(401, 'Your session has expired. Sign in again.');
  if (sub) req.userId = sub;
  next();
};
