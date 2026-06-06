import winston from 'winston';

const { combine, timestamp, printf, colorize, errors } = winston.format;

const logFormat = printf(({ level, message, timestamp, traceId, method, path, statusCode, error, ...rest }) => {
  const base = `${timestamp} [${level}]`;
  const trace = traceId ? ` [traceId=${traceId}]` : '';
  const req = method && path ? ` ${method} ${path}` : '';
  const status = statusCode ? ` → ${statusCode}` : '';
  const err = error ? ` | error=${JSON.stringify(error)}` : '';
  const extra = Object.keys(rest).length > 0 ? ` | ${JSON.stringify(rest)}` : '';
  return `${base}${trace}${req}${status} ${message}${err}${extra}`;
});

export const logger = winston.createLogger({
  level: process.env['NODE_ENV'] === 'production' ? 'info' : 'debug',
  format: combine(
    errors({ stack: true }),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    logFormat,
  ),
  defaultMeta: { service: 'hintro-api' },
  transports: [
    new winston.transports.Console({
      format: combine(colorize(), logFormat),
    }),
  ],
});

// Add file transport in production
if (process.env['NODE_ENV'] === 'production') {
  logger.add(
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
  );
  logger.add(
    new winston.transports.File({ filename: 'logs/combined.log' }),
  );
}
