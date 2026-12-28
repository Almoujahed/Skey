import { Request, Response, NextFunction } from 'express';

/**
 * Demo read-only guard.
 *
 * Active ONLY when API_READ_ONLY === 'true' (intended for the Vercel
 * preview/demo environment only — production never sets this variable, so
 * the guard is completely inert there). Rejects every mutating request
 * outside an explicit allowlist. Enforcement is at the API layer, before
 * authentication and before any database work.
 *
 * Fail-closed by design: an unlisted POST/PUT/PATCH/DELETE is rejected, so
 * a forgotten write endpoint can never slip through.
 *
 * Allowlist rationale (each verified in code):
 *  - POST /auth/login, /auth/logout — session surface required for any
 *    inspection. The read-only login variant performs zero DB writes
 *    (see authService). /auth/refresh is deliberately NOT listed: the
 *    storefront never calls it, and blocking it guarantees zero
 *    token-rotation writes.
 *  - POST /warehouses, /warehouses/:id, /warehouses/:id/stock — read-only
 *    lookups implemented as POST (filter-body style).
 *  - POST /groups, /categories — read-only catalog lookups via POST.
 *  - POST /coupons/quote — pure price computation (no persistence).
 *  - PATCH /notifications/:id/read, /notifications/read-all — per-user
 *    read-state flags only. Zero business impact (no orders, prices,
 *    stock, or ERP effects); required so the admin notifications screen
 *    can demonstrate real server-side persistence in the demo.
 *  - POST /admin/orders — admin order creation. Scoped to the isolated
 *    demo schema (DB_SCHEMA=demo); exercises the same server-side
 *    pricing, stock deduction, and payment ledger as the storefront.
 *  - Product management (POST /products create, PUT/DELETE /products/:id,
 *    POST /admin/products/:id/images, POST /images/upload) — catalog
 *    mutations confined to the isolated demo schema so the admin product
 *    edit/create/delete flows are fully exercisable during inspection.
 *  - POST /admin/customers — admin customer creation, confined to the
 *    isolated demo schema.
 *  - POST /admin/merchants — partner store creation (user + store rows in
 *    the isolated demo schema only).
 *  - POST /addresses, POST /orders — the customer purchase chain, so the
 *    full checkout flow (multi-product orders included) is exercisable
 *    end-to-end during inspection.
 *  - POST/DELETE /auth/me/avatar — profile picture upload/removal for the
 *    signed-in account (image asset + avatar_url only).
 */

export const isReadOnlyMode = (): boolean => process.env.API_READ_ONLY === 'true';

const API_PREFIX = process.env.API_PREFIX || '/api/v1';
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const ALLOWED_MUTATING: RegExp[] = [
  /^\/auth\/login$/,
  /^\/auth\/logout$/,
  /^\/warehouses$/,
  /^\/warehouses\/[^/]+$/,
  /^\/warehouses\/[^/]+\/stock$/,
  /^\/groups$/,
  /^\/categories$/,
  /^\/coupons\/quote$/,
  /^\/notifications\/[^/]+\/read$/,
  /^\/notifications\/read-all$/,
  /^\/admin\/orders$/,
  /^\/admin\/customers$/,
  /^\/admin\/merchants$/,
  /^\/addresses$/,
  /^\/orders$/,
  /^\/auth\/me\/avatar$/,
  /^\/products$/,
  /^\/products\/[^/]+$/,
  /^\/admin\/products\/[^/]+\/images$/,
  /^\/images\/upload$/,
];

export const readOnlyGuard = (req: Request, res: Response, next: NextFunction): void => {
  if (!isReadOnlyMode() || !MUTATING_METHODS.has(req.method)) {
    next();
    return;
  }

  const path = req.path.startsWith(API_PREFIX) ? req.path.slice(API_PREFIX.length) : req.path;
  if (ALLOWED_MUTATING.some((pattern) => pattern.test(path))) {
    next();
    return;
  }

  res.status(403).json({
    success: false,
    error: {
      code: 'READ_ONLY_MODE',
      message: 'Demo environment is read-only. Write operations are disabled.',
    },
  });
};
