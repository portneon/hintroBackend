import { describe, it, expect } from 'vitest';
import request from 'supertest';
import Server from '../../../server.js';

const server = new Server(3000);
const app = server.app;

describe('Meeting Integration Tests', () => {
  describe('GET /api/meetings', () => {
    it('should return 401 Unauthorized if no JWT is provided', async () => {
      const response = await request(app)
        .get('/api/meetings');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
      expect(response.body.error.message).toBe('Missing or invalid authorization header');
    });
  });

  describe('GET /api/meetings/:id', () => {
    it('should return 401 Unauthorized if no JWT is provided', async () => {
      const response = await request(app)
        .get('/api/meetings/123');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});
