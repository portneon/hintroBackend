import type { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../errors/index.js';
import { logger } from '../utils/logger.js';
import { sendError } from '../utils/response.js';

/**
 * Global Express error handler.
 * Maps AppError subclasses to HTTP status codes.
 * Always returns the standardized error response format.
 */
export function globalErrorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const traceId = (req as any).traceId ?? 'unknown';

  // Log the error
  logger.error(err.message, {
    traceId,
    method: req.method,
    path: req.originalUrl,
    stack: err.stack,
  });

  // Handle known operational errors
  if (err instanceof AppError) {
    const details = err instanceof ValidationError ? err.details : undefined;
    sendError(res, err.code, err.message, err.statusCode, details);
    return;
  }

  // Handle unknown errors
  sendError(res, 'INTERNAL_ERROR', 'An unexpected error occurred', 500);
}
