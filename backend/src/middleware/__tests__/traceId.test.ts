import { describe, it, expect, vi } from 'vitest';
import { traceIdMiddleware } from '../traceId.js';
import type { Request, Response, NextFunction } from 'express';

describe('traceIdMiddleware', () => {
  it('should generate a traceId if not present in headers', () => {
    const req = { headers: {} } as Request;
    const res = { setHeader: vi.fn() } as unknown as Response;
    const next = vi.fn() as NextFunction;

    traceIdMiddleware(req, res, next);

    expect((req as any).traceId).toBeDefined();
    expect(typeof (req as any).traceId).toBe('string');
    expect(res.setHeader).toHaveBeenCalledWith('x-trace-id', (req as any).traceId);
    expect(next).toHaveBeenCalled();
  });

  it('should use existing traceId from headers', () => {
    const req = { headers: { 'x-trace-id': 'custom-id-123' } } as unknown as Request;
    const res = { setHeader: vi.fn() } as unknown as Response;
    const next = vi.fn() as NextFunction;

    traceIdMiddleware(req, res, next);

    expect((req as any).traceId).toBe('custom-id-123');
    expect(res.setHeader).toHaveBeenCalledWith('x-trace-id', 'custom-id-123');
    expect(next).toHaveBeenCalled();
  });
});
