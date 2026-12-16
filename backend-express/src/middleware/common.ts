import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import hpp from 'hpp';
import mongoSanitize from 'express-mongo-sanitize';
import { body, validationResult } from 'express-validator';
import { AppError, ValidationError } from '../utils/errors';

// ============================================
// RATE LIMITING
// ============================================

export const apiRateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please try again later',
    },
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  skipSuccessfulRequests: true,
  message: {
    success: false,
    error: {
      code: 'AUTH_RATE_LIMIT_EXCEEDED',
      message: 'Too many authentication attempts, please try again later',
    },
  },
});

export const strictRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute
  message: {
    success: false,
    error: {
      code: 'STRICT_RATE_LIMIT_EXCEEDED',
      message: 'Rate limit exceeded for this endpoint',
    },
  },
});

// ============================================
// SECURITY MIDDLEWARE
// ============================================

export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:', 'http://localhost:3001', 'blob:'],
      connectSrc: [
        "'self'",
        process.env.FRONTEND_URL || 'http://localhost:5173',
        process.env.APP_URL || 'http://localhost:3001',
      ],
    },
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
});

/**
 * Pure origin policy:
 * - Non-browser requests (no Origin header) are allowed.
 * - Same-origin browser requests (Origin host === request Host) are always
 *   allowed — the SPA served by this backend calls its own /api/v1 directly.
 * - Explicit allowlist: CORS_ORIGIN env entries, APP_URL origin, and local dev
 *   origins. Disallowed origins get a diagnosable 403 instead of a 500.
 */
export const isAllowedCorsOrigin = (
  origin: string | undefined,
  hostHeader?: string,
  env: { CORS_ORIGIN?: string; APP_URL?: string; PORT?: string } = process.env
): boolean => {
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    if (hostHeader && parsed.host.toLowerCase() === hostHeader.toLowerCase()) {
      return true;
    }
  } catch {
    return false;
  }

  const envOrigins = (env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const allowedOrigins = new Set([
    ...envOrigins,
    'http://localhost:5173',
    'http://localhost:5175',
    'http://localhost:3000',
    `http://localhost:${env.PORT || '3001'}`,
    'http://localhost',
  ]);

  if (env.APP_URL) {
    try {
      allowedOrigins.add(new URL(env.APP_URL).origin);
    } catch { /* ignore malformed APP_URL */ }
  }

  return allowedOrigins.has(origin);
};

export const corsOptions = cors((req, callback) => {
  const origin = req.headers.origin;
  if (isAllowedCorsOrigin(origin, req.headers.host)) {
    callback(null, {
      origin: true,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
        'Accept',
        'Origin',
        'X-API-Version',
        'X-API-Key',
      ],
      exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
      maxAge: 86400,
    });
    return;
  }
  callback(new AppError('Origin is not allowed by CORS', 403, 'CORS_ORIGIN_DENIED'));
});

export const compressionMiddleware = compression({
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
  level: 6,
});

export const hppMiddleware = hpp({
  whitelist: [
    'price',
    'rating',
    'sort',
    'category',
    'brand',
    'status',
  ],
});

export const sanitizeMiddleware = mongoSanitize({
  replaceWith: '_',
  onSanitize: ({ key }) => {
    console.warn(`Sanitized key: ${key} from request`);
  },
});

// ============================================
// VALIDATION MIDDLEWARE
// ============================================

export const validateRequest = (req: Request, _res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorDetails: Record<string, string[]> = {};
    
    errors.array().forEach((error) => {
      const param = error.type === 'field' ? error.path : 'body';
      if (!errorDetails[param]) {
        errorDetails[param] = [];
      }
      errorDetails[param].push(error.msg);
    });

    throw new ValidationError('Validation failed', errorDetails);
  }
  
  next();
};

// Common validation chains
export const validatePagination = [
  body('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  body('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  body('sortBy').optional().isString().trim().escape(),
  body('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
  validateRequest,
];

export const validateEmail = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  validateRequest,
];

export const validatePassword = [
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/[a-z]/)
    .withMessage('Password must contain a lowercase letter')
    .matches(/[A-Z]/)
    .withMessage('Password must contain an uppercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain a number')
    .matches(/[^a-zA-Z0-9]/)
    .withMessage('Password must contain a special character'),
  validateRequest,
];

// ============================================
// REQUEST LOGGING
// ============================================

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      userId: (req as any).user?.userId,
    };

    if (res.statusCode >= 400) {
      console.error('Request error:', logData);
    } else {
      console.log('Request:', logData);
    }
  });

  next();
};

// ============================================
// API VERSIONING
// ============================================

export const apiVersionMiddleware = (version: string) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    req.headers['x-api-version'] = version;
    next();
  };
};

// ============================================
// REQUEST ID
// ============================================

export const requestIdMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const requestId = req.headers['x-request-id'] || `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  req.headers['x-request-id'] = requestId as string;
  res.setHeader('X-Request-Id', requestId as string);
  next();
};
