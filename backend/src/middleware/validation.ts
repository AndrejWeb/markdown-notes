import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

type ValidationTarget = 'body' | 'query' | 'params';

export function validate(schema: ZodSchema, target: ValidationTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req[target]);
      if (target === 'query') {
        (req as any).validatedQuery = parsed;
      } else {
        (req as any)[target] = parsed;
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const error: any = new Error(
          err.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ')
        );
        error.statusCode = 400;
        throw error;
      }
      throw err;
    }
  };
}
