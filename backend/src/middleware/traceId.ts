import type { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

/**
 * Middleware that attaches a trace ID to every request.
 * Reads from `x-trace-id` header or generates a new UUID.
 * Sets the response header as well.
 */
export function traceIdMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const traceId = (req.headers['x-trace-id'] as string) || uuidv4();
  (req as any).traceId = traceId;
  _res.setHeader('x-trace-id', traceId);
  next();
}
