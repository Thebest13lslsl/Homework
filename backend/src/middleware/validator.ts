import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

type ValidationTarget = 'body' | 'query' | 'params';

export const validate = (schema: ZodSchema, target: ValidationTarget = 'body') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const data = req[target];
    const result = schema.safeParse(data);

    if (!result.success) {
      const messages = result.error.errors.map(
        (err) => `${err.path.join('.')}: ${err.message}`
      );
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: messages,
      });
      return;
    }

    if (target === 'body') {
      req.body = result.data;
    }

    next();
  };
};

export const validateMultiple = (
  schemas: { schema: ZodSchema; target: ValidationTarget }[]
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const allErrors: string[] = [];

    for (const { schema, target } of schemas) {
      const result = schema.safeParse(req[target]);
      if (!result.success) {
        const messages = result.error.errors.map(
          (err) => `${target}.${err.path.join('.')}: ${err.message}`
        );
        allErrors.push(...messages);
      } else if (target === 'body') {
        req.body = result.data;
      }
    }

    if (allErrors.length > 0) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: allErrors,
      });
      return;
    }

    next();
  };
};
