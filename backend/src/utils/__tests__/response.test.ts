import { describe, it, expect, vi } from 'vitest';
import { sendSuccess, sendError } from '../response.js';
import type { Response } from 'express';

describe('Response Utility', () => {
  it('sendSuccess should format correctly', () => {
    const mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
      req: { traceId: 'test-trace-id' }
    } as unknown as Response;

    sendSuccess(mockRes, { foo: 'bar' }, 201);

    expect(mockRes.status).toHaveBeenCalledWith(201);
    expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
      success: true,
      data: { foo: 'bar' }
    }));
  });

  it('sendError should format correctly', () => {
    const mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
      req: { traceId: 'test-trace-id' }
    } as unknown as Response;

    sendError(mockRes, 'VALIDATION_ERROR', 'Bad input', 400, ['name is required']);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Bad input',
        details: ['name is required']
      }
    }));
  });
});
