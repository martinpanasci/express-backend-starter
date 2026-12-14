import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/app-error.js';
function normalize(error: unknown) {
  if (error instanceof AppError) return error;
  if (error instanceof Error && 'status' in error) {
    switch (error.status) {
      case 400:
        return new AppError(400, 'BAD_REQUEST', 'Invalid request');
      case 413:
        return new AppError(413, 'PAYLOAD_TOO_LARGE', 'Request body too large');
      case 415:
        return new AppError(
          415,
          'UNSUPPORTED_MEDIA_TYPE',
          'Unsupported media type',
        );
    }
  }
  return new AppError(500, 'INTERNAL_ERROR', 'Internal server error');
}
export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  req,
  res,
  next,
) => {
  if (res.headersSent) return next(error);
  const { status, code, message } = normalize(error);
  if (status >= 500) req.log.error({ code }, 'Request failed');
  res.status(status).json({ error: { code, message, requestId: req.id } });
};
