import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { logger } from '../utils/logger';

// CSRF token generation and validation
export const csrfProtection = () => {
  return (req: Request, res: Response, next: NextFunction): void => {
    // Skip CSRF for GET, HEAD, OPTIONS
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      next();
      return;
    }

    const csrfToken = req.headers['x-csrf-token'] as string;
    const cookieToken = req.cookies?.csrfToken;

    // In development or when using Bearer auth, skip CSRF
    if (req.headers.authorization?.startsWith('Bearer ')) {
      next();
      return;
    }

    if (!csrfToken || !cookieToken || csrfToken !== cookieToken) {
      res.status(403).json({ success: false, error: 'Invalid CSRF token' });
      return;
    }

    next();
  };
};

export const generateCsrfToken = (_req: Request, res: Response): void => {
  const token = crypto.randomBytes(32).toString('hex');
  res.cookie('csrfToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 3600000,
  });
  res.json({ success: true, data: { csrfToken: token } });
};

// XSS protection via input sanitization
export const sanitizeInput = () => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (req.body && typeof req.body === 'object') {
      req.body = deepSanitize(req.body);
    }
    if (req.query && typeof req.query === 'object') {
      req.query = deepSanitize(req.query) as typeof req.query;
    }
    next();
  };
};

function deepSanitize(obj: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      sanitized[key] = stripDangerousChars(value);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map((item) => {
        if (typeof item === 'string') return stripDangerousChars(item);
        if (typeof item === 'object' && item !== null) return deepSanitize(item as Record<string, unknown>);
        return item;
      });
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = deepSanitize(value as Record<string, unknown>);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

function stripDangerousChars(input: string): string {
  // Remove null bytes
  let cleaned = input.replace(/\0/g, '');
  // Strip script tags
  cleaned = cleaned.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  // Strip event handlers
  cleaned = cleaned.replace(/\bon\w+\s*=\s*["'][^"']*["']/gi, '');
  // Strip javascript: URLs
  cleaned = cleaned.replace(/javascript\s*:/gi, '');
  return cleaned;
}

// SQL injection protection (defense in depth - Prisma handles parameterized queries)
export const sqlInjectionGuard = () => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const suspiciousPatterns = [
      /(\b(UNION|SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b.*\b(FROM|INTO|TABLE|DATABASE|SET)\b)/i,
      /(';\s*--)/,
      /(--\s*$)/m,
      /(\b(OR|AND)\b\s+\d+\s*=\s*\d+)/i,
    ];

    const checkValue = (value: unknown, path: string): boolean => {
      if (typeof value === 'string') {
        for (const pattern of suspiciousPatterns) {
          if (pattern.test(value)) {
            logger.warn(`Potential SQL injection detected in ${path}: ${value.substring(0, 100)}`);
            return true;
          }
        }
      }
      return false;
    };

    const checkObject = (obj: Record<string, unknown>, prefix: string): boolean => {
      for (const [key, value] of Object.entries(obj)) {
        const path = `${prefix}.${key}`;
        if (checkValue(value, path)) return true;
        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          if (checkObject(value as Record<string, unknown>, path)) return true;
        }
        if (Array.isArray(value)) {
          for (let i = 0; i < value.length; i++) {
            if (checkValue(value[i], `${path}[${i}]`)) return true;
          }
        }
      }
      return false;
    };

    if (req.body && typeof req.body === 'object' && checkObject(req.body, 'body')) {
      res.status(400).json({ success: false, error: 'Invalid input detected' });
      return;
    }

    if (req.query && typeof req.query === 'object' && checkObject(req.query as Record<string, unknown>, 'query')) {
      res.status(400).json({ success: false, error: 'Invalid input detected' });
      return;
    }

    next();
  };
};
