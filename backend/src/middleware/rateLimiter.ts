import rateLimit from 'express-rate-limit';
import { APP_CONSTANTS } from '../config/constants';
import { Request, Response } from 'express';

export const generalLimiter = rateLimit({
  windowMs: APP_CONSTANTS.GENERAL_RATE_LIMIT.windowMs,
  max: APP_CONSTANTS.GENERAL_RATE_LIMIT.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests. Please try again later.',
  },
  keyGenerator: (req: Request): string => {
    return req.ip || req.headers['x-forwarded-for'] as string || 'unknown';
  },
});

export const aiLimiter = rateLimit({
  windowMs: APP_CONSTANTS.AI_RATE_LIMIT.windowMs,
  max: APP_CONSTANTS.AI_RATE_LIMIT.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'AI generation rate limit reached. Please wait before generating more content.',
  },
  keyGenerator: (req: Request): string => {
    return req.ip || req.headers['x-forwarded-for'] as string || 'unknown';
  },
  handler: (_req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: 'AI generation rate limit reached. Please wait before generating more content.',
      retryAfter: Math.ceil(APP_CONSTANTS.AI_RATE_LIMIT.windowMs / 1000),
    });
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many authentication attempts. Please try again in 15 minutes.',
  },
});
