import express, { type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import path from 'path';
import { fileURLToPath } from 'url';

// Middleware
import { traceIdMiddleware } from './middleware/traceId.js';
import { requestLogger } from './middleware/requestLogger.js';
import { globalErrorHandler } from './middleware/errorHandler.js';

// Routes
import authRoutes from './modules/auth/auth.controller.js';
import meetingRoutes from './modules/meetings/meeting.controller.js';
import actionItemRoutes from './modules/action-items/action-item.controller.js';

// Config
import { swaggerSpec } from './config/swagger.js';
import { logger } from './utils/logger.js';

class Server {
  public app: express.Application;
  private port: number;

  constructor(port: number) {
    this.app = express();
    this.port = port;
    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  /**
   * Initialize global middleware stack.
   * Order matters: traceId → security → parsing → logging.
   */
  private initializeMiddleware(): void {
    // Trace ID — must be first
    this.app.use(traceIdMiddleware);

    // Security
    this.app.use(helmet());
    this.app.use(cors({ origin: '*' }));

    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));

    // Request logging
    this.app.use(requestLogger);

  }

  /**
   * Mount all route handlers.
   */
  private initializeRoutes(): void {
    // Public utility routes
    /**
     * @swagger
     * /health:
     *   get:
     *     summary: Check API health status
     *     tags: [Utility]
     *     responses:
     *       200:
     *         description: API is healthy
     */
    this.app.get('/health', (_req: Request, res: Response) => {
      res.json({ status: 'UP', timestamp: new Date().toISOString() });
    });

    /**
     * @swagger
     * /api/evaluation:
     *   get:
     *     summary: Get evaluation details
     *     tags: [Utility]
     *     responses:
     *       200:
     *         description: Evaluation details with candidate info and tech stack
     */
    this.app.get('/api/evaluation', (_req: Request, res: Response) => {
      res.json({
        candidateName: process.env['CANDIDATE_NAME'] || 'Shashwat Sharma',
        candidateEmail: process.env['CANDIDATE_EMAIL'] || 'shashwat.sharma@adypu.edu.in',
        projectName: 'Hintro Meeting Intelligence Service',
        techStack: {
          runtime: 'Node.js + TypeScript',
          framework: 'Express 5',
          database: 'MySQL + Prisma ORM',
          ai: 'Google Gemini 2.0 Flash',
          auth: 'JWT (jsonwebtoken + bcryptjs)',
          scheduler: 'node-cron',
          integration: 'Slack Incoming Webhook',
          logging: 'Winston',
          validation: 'Zod',
          docs: 'Swagger',
        },
      });
    });

    // Swagger API docs
    this.app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
      customSiteTitle: 'Hintro API Docs',
      customCss: '.swagger-ui .topbar { display: none }',
    }));

    // Auth routes (public)
    this.app.use('/auth', authRoutes);

    // Protected API routes
    this.app.use('/api/meetings', meetingRoutes);
    this.app.use('/api/action-items', actionItemRoutes);

    // 404 catch-all
    this.app.use((req: Request, res: Response) => {
      res.status(404).json({
        traceId: (req as any).traceId || 'unknown',
        success: false,
        error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.originalUrl} not found` },
      });
    });
  }

  /**
   * Initialize global error handling — must be last.
   */
  private initializeErrorHandling(): void {
    this.app.use(globalErrorHandler);
  }

  /**
   * Start the HTTP server.
   */
  public listen(): void {
    this.app.listen(this.port, () => {
      logger.info(`🚀 Hintro Backend running on port ${this.port}`);
      logger.info(`📚 API Docs: http://localhost:${this.port}/api-docs`);
      logger.info(`❤️  Health: http://localhost:${this.port}/health`);
    });
  }
}

export default Server;
