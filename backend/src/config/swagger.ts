import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Hintro Meeting Intelligence API',
      version: '1.0.0',
      description:
        'AI-powered meeting intelligence service that analyzes transcripts, extracts action items, and sends overdue reminders.',
      contact: {
        name: 'Shashwat Sharma',
      },
    },
    servers: [
      {
        url: `http://localhost:${process.env['PORT'] || 3000}`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            traceId: { type: 'string' },
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
                details: {
                  type: 'array',
                  items: { type: 'string' },
                },
              },
            },
          },
        },
        Success: {
          type: 'object',
          properties: {
            traceId: { type: 'string' },
            success: { type: 'boolean', example: true },
            data: { type: 'object' },
          },
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Meetings', description: 'Meeting management' },
      { name: 'Action Items', description: 'Action item tracking' },
    ],
  },
  apis: ['./src/modules/**/*.controller.ts', './src/server.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
