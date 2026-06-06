import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger.js';

/**
 * Singleton Prisma client instance.
 * Re-uses the same instance across the application.
 */
const prisma = new PrismaClient({
  log: [
    { emit: 'event', level: 'query' },
    { emit: 'event', level: 'error' },
    { emit: 'event', level: 'warn' },
  ],
});

prisma.$on('error', (e: { message: string }) => {
  logger.error('Prisma error', { error: e.message });
});

prisma.$on('warn', (e: { message: string }) => {
  logger.warn('Prisma warning', { warning: e.message });
});

export default prisma;
