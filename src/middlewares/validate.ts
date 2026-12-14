import type { RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../errors/app-error.js';

// Keep parsed values separate because Express 5 exposes query through a getter.
export function validate(
  schemas: Partial<Record<'body' | 'query' | 'params', z.ZodType>>,
): RequestHandler {
  const schema = z.object(schemas);
  return async (req, res, next) => {
    const parsed = await schema.safeParseAsync({
      body: req.body as unknown,
      query: req.query,
      params: req.params,
    });
    if (!parsed.success)
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid request data');
    res.locals.validated = parsed.data;
    next();
  };
}
