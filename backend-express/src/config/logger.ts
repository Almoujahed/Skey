import winston from 'winston';
import path from 'path';

const { combine, timestamp, printf, colorize, errors, json } = winston.format;

const logFormat = printf(({ level, message, timestamp, stack, ...metadata }) => {
  let msg = `${timestamp} [${level}]: ${message}`;
  if (Object.keys(metadata).length > 0) {
    msg += ` ${JSON.stringify(metadata)}`;
  }
  if (stack) {
    msg += `\n${stack}`;
  }
  return msg;
});

// Vercel serverless has a read-only filesystem, so file transports must be skipped
const isServerless = process.env.VERCEL === '1';

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  exitOnError: false,
  defaultMeta: {
    service: 'skey-store-api',
    environment: process.env.NODE_ENV || 'development',
  },
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true })
  ),
  transports: [
    // Console transport
    new winston.transports.Console({
      format: combine(
        colorize(),
        logFormat
      ),
    }),
    // File transports (local only — serverless filesystem is read-only)
    ...(isServerless
      ? []
      : [
          new winston.transports.File({
            filename: path.join('logs', 'error.log'),
            level: 'error',
            format: json(),
          }),
          new winston.transports.File({
            filename: path.join('logs', 'combined.log'),
            format: json(),
          }),
        ]),
  ],
  ...(isServerless
    ? {}
    : {
        exceptionHandlers: [
          new winston.transports.File({ filename: path.join('logs', 'exceptions.log') }),
        ],
        rejectionHandlers: [
          new winston.transports.File({ filename: path.join('logs', 'rejections.log') }),
        ],
      }),
});

// Request logger
export const requestLogger = winston.createLogger({
  level: 'info',
  format: combine(
    timestamp(),
    json()
  ),
  transports: isServerless
    ? [new winston.transports.Console({ format: combine(timestamp(), json()) })]
    : [
        new winston.transports.File({
          filename: path.join('logs', 'requests.log'),
        }),
      ],
});

export default logger;
