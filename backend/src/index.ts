import Server from './server.js';
import { schedulerService } from './scheduler/scheduler.service.js';
import { logger } from './utils/logger.js';

const port = parseInt(process.env['PORT'] || '3000', 10);
const server = new Server(port);

// Start the HTTP server
server.listen();

// Start the scheduler (overdue reminder jobs)
schedulerService.startJobs();

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  logger.info('Shutting down gracefully...');
  process.exit(0);
});
