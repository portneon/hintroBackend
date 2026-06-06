import type { Response } from 'express';

interface SuccessResponse<T> {
  traceId: string;
  success: true;
  data: T;
}

interface ErrorResponse {
  traceId: string;
  success: false;
  error: {
    code: string;
    message: string;
    details?: string[];
  };
}

/**
 * Send a standardized success response.
 */
export function sendSuccess<T>(res: Response, data: T, statusCode = 200): void {
  const traceId = (res.req as any).traceId ?? 'unknown';
  const body: SuccessResponse<T> = {
    traceId,
    success: true,
    data,
  };
  res.status(statusCode).json(body);
}

/**
 * Send a standardized error response.
 */
export function sendError(
  res: Response,
  code: string,
  message: string,
  statusCode = 500,
  details?: string[],
): void {
  const traceId = (res.req as any).traceId ?? 'unknown';
  const body: ErrorResponse = {
    traceId,
    success: false,
    error: { code, message, ...(details && { details }) },
  };
  res.status(statusCode).json(body);
}
