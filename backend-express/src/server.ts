import 'dotenv/config';
import 'reflect-metadata';
import express from 'express';
import fs from 'fs';
import path from 'path';

import { initializeDatabase } from './config/database';
import { initializeSkeyDatabase } from './config/skeyDatabase';
import { getUploadsRoot } from './config/uploadPath';
import { corsOptions, securityHeaders, compressionMiddleware, hppMiddleware, sanitizeMiddleware, requestIdMiddleware, requestLogger, apiRateLimiter, authRateLimiter } from './middleware/common';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { readOnlyGuard } from './middleware/readOnlyGuard';
import { demoDataMasking } from './middleware/demoDataMasking';
import logger from './config/logger';
import { setupSwagger } from './config/swagger';

// Environment variables are loaded by the `dotenv/config` import at the top of this file.

// ============================================
// EXPRESS APP SETUP
// ============================================

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);
const API_PREFIX = process.env.API_PREFIX || '/api/v1';
const isServerless = process.env.VERCEL === '1';

// ============================================
// MIDDLEWARE
// ============================================

// Security
app.use(securityHeaders);
app.use(corsOptions);
app.use(compressionMiddleware);
app.use(hppMiddleware);
app.use(sanitizeMiddleware);

// Request parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request ID & Logging
app.use(requestIdMiddleware);
app.use(requestLogger);

// ============================================
// HEALTH CHECK (liveness — independent of DB connectivity)
// ============================================

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
    },
  });
});

// Database initialization for serverless deployments (Vercel).
// startServer() below never runs there, so the DataSource must be initialized
// lazily on the first request of each cold start. The memoized promise gives a
// single shared initialization per instance — no extra DataSource/pool per
// request and no race between concurrent first requests — and it is reset on
// failure so a later request can retry instead of staying stuck on a rejected
// promise.
let dbInitPromise: Promise<unknown> | null = null;
const ensureDatabaseInitialized = (): Promise<unknown> => {
  dbInitPromise ??= (async () => {
    await initializeDatabase();
    await initializeSkeyDatabase();
  })();
  dbInitPromise.catch(() => {
    dbInitPromise = null;
  });
  return dbInitPromise;
};

if (isServerless) {
  app.use(async (_req, _res, next) => {
    try {
      await ensureDatabaseInitialized();
      next();
    } catch (error) {
      next(error);
    }
  });
}

// Static files - uploaded images stored outside source code by default
app.use(
  '/uploads',
  express.static(getUploadsRoot(), {
    setHeaders: (res) => {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  })
);

// Swagger / OpenAPI docs
setupSwagger(app);

// Static files - serve frontend build
app.use(express.static(path.join(process.cwd(), 'public')));

// ============================================
// API ROUTES (to be imported)
// ============================================

import authRoutes from './routes/authRoutes';
import productRoutes from './routes/productRoutes';
import cartRoutes from './routes/cartRoutes';
import orderRoutes from './routes/orderRoutes';
import addressRoutes from './routes/addressRoutes';
import notificationRoutes from './routes/notificationRoutes';
import walletRoutes from './routes/walletRoutes';
import offerRoutes from './routes/offerRoutes';
import categoryRoutes from './routes/categoryRoutes';
import customerRoutes from './routes/customerRoutes';
import inventoryRoutes from './routes/inventoryRoutes';
import adminOrderRoutes from './routes/adminOrderRoutes';
import adminDashboardRoutes from './routes/adminDashboardRoutes';
import imageRoutes from './routes/imageRoutes';
import adminProductRoutes from './routes/adminProductRoutes';
import warehouseRoutes from './routes/warehouseRoutes';
import shippingRoutes from './routes/shippingRoutes';
import onyxSyncRoutes from './routes/onyxSyncRoutes';
import adminCategoryRoutes from './routes/adminCategoryRoutes';
import centralSyncRoutes from './routes/centralSyncRoutes';
import paymentRoutes from './routes/paymentRoutes';
import adminMerchantRoutes from './routes/adminMerchantRoutes';
import merchantRoutes from './routes/merchantRoutes';
import integrationRoutes from './routes/integrationRoutes';
import couponRoutes from './routes/couponRoutes';
import adminCouponRoutes from './routes/adminCouponRoutes';

// Demo read-only guard — mounted first so it also covers /auth (login/logout
// stay allowlisted). Rejects mutating API requests when API_READ_ONLY is set
// (Vercel preview only). Inert in production where the variable is absent.
app.use(API_PREFIX, readOnlyGuard);
// Demo PII masking — masks customer personal data in JSON responses under
// the same flag. Inert in production.
app.use(API_PREFIX, demoDataMasking);

// Rate limiting: strict limiter for auth endpoints, general limiter for the rest of the API
app.use(`${API_PREFIX}/auth`, authRateLimiter, authRoutes);
app.use(API_PREFIX, apiRateLimiter);

app.use(`${API_PREFIX}`, productRoutes);
app.use(`${API_PREFIX}/cart`, cartRoutes);
app.use(`${API_PREFIX}/orders`, orderRoutes);
app.use(`${API_PREFIX}/addresses`, addressRoutes);
app.use(`${API_PREFIX}/notifications`, notificationRoutes);
app.use(`${API_PREFIX}/wallet`, walletRoutes);
app.use(`${API_PREFIX}/offers`, offerRoutes);
app.use(`${API_PREFIX}`, categoryRoutes);
app.use(`${API_PREFIX}`, customerRoutes);
app.use(`${API_PREFIX}`, inventoryRoutes);
app.use(`${API_PREFIX}/coupons`, couponRoutes);
app.use(`${API_PREFIX}/admin/orders`, adminOrderRoutes);
app.use(`${API_PREFIX}/merchants`, merchantRoutes);
app.use(`${API_PREFIX}/admin/merchants`, adminMerchantRoutes);
app.use(`${API_PREFIX}/admin/dashboard`, adminDashboardRoutes);
app.use(`${API_PREFIX}/admin/products`, adminProductRoutes);
app.use(`${API_PREFIX}/admin/categories`, adminCategoryRoutes);
app.use(`${API_PREFIX}/admin/coupons`, adminCouponRoutes);
app.use(`${API_PREFIX}/admin/sync`, centralSyncRoutes);
// Payment system: admin reconciliation + customer bank-transfer endpoints +
// provider webhooks. Mounted at BOTH scopes so customer routes live under
// /api/v1/payments and admin routes under /api/v1/admin/payments.
app.use(`${API_PREFIX}/payments`, paymentRoutes);
app.use(`${API_PREFIX}/admin`, paymentRoutes);
app.use(`${API_PREFIX}/images`, imageRoutes);
app.use(`${API_PREFIX}/warehouses`, warehouseRoutes);
// Legacy alias: some existing clients call this resource "houses".
// Same router, same read-only behavior — no duplicate logic.
app.use(`${API_PREFIX}/houses`, warehouseRoutes);
app.use(`${API_PREFIX}/shipping`, shippingRoutes);
// Onyx external product sync (WordPress-style path used by the sync tool).
// Final registered path: POST /api/v1/wp-json/onyx/v1/products
app.use(`${API_PREFIX}/wp-json/onyx/v1/products`, onyxSyncRoutes);
// Phase 1 — External service integration surface (independent service-key auth,
// disabled by default; fails closed with 503 until SERVICE_AUTH_ENABLED=true).
app.use(`${API_PREFIX}/integration`, integrationRoutes);

// Serve React app for all non-API routes (SPA fallback)
app.get('*', (req, res, next) => {
  if (!req.path.startsWith(API_PREFIX) && !req.path.startsWith('/uploads') && !req.path.startsWith('/health')) {
    // In the serverless bundle public/ may be absent — failing to send it must
    // never surface as a 500. On Vercel, includeFiles puts public/ next to the
    // compiled function (use __dirname); locally it lives under process.cwd().
    // Answer with a clean JSON 404 only when no copy exists.
    const indexPath = [
      path.join(__dirname, 'public', 'index.html'),
      path.join(process.cwd(), 'public', 'index.html'),
    ].find((p) => fs.existsSync(p));
    if (indexPath) {
      res.sendFile(indexPath);
    } else {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: `Route ${req.method} ${req.originalUrl} not found — API routes live under ${API_PREFIX}`,
        },
      });
    }
  } else {
    next();
  }
});

// ============================================
// ERROR HANDLING
// ============================================

app.use(notFoundHandler);
app.use(errorHandler);

// ============================================
// SERVER STARTUP (for local development only)
// ============================================
// When deployed on Vercel, the app is exported instead of listening.
// Vercel sets VERCEL=1 environment variable.

const startServer = async () => {
  try {
    // Initialize Skey Store database
    await initializeDatabase();

    // Initialize optional Skey integration (non-blocking)
    await initializeSkeyDatabase();
    
    // Start server - bind to 0.0.0.0 so external hosts can reach it
    const HOST = process.env.HOST || '0.0.0.0';
    app.listen(PORT, HOST, () => {
      logger.info(`🚀 Server running on ${HOST}:${PORT}`);
      logger.info(`📡 API available at ${process.env.APP_URL || `http://localhost:${PORT}`}${API_PREFIX}`);
      logger.info(`🔍 Health check at ${process.env.APP_URL || `http://localhost:${PORT}`}/health`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Handle uncaught errors. In serverless (Vercel), exiting the process kills the
// worker mid-invocation and surfaces as 500 FUNCTION_INVOCATION_FAILED; log and
// keep the worker alive so Express errorHandler can respond cleanly.
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  if (!isServerless) {
    process.exit(1);
  }
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection:', reason);
  if (!isServerless) {
    process.exit(1);
  }
});

// Only start the server when running locally (not on Vercel)
if (!isServerless) {
  startServer();
}

// Export the app for Vercel Serverless Functions
export default app;

