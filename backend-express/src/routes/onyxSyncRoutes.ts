import { Router, Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../config/database';
import { Product } from '../models/Product';
import { productAdminService } from '../services/business/productAdminService';
import type { CreateProductInput } from '../services/business/productAdminService';
import { authenticate, requireAdmin } from '../middleware/auth';
import { ValidationError } from '../utils/errors';
import { assertLocalStockAuthority } from '../services/business/inventoryPort';

/**
 * Onyx product sync adapter.
 *
 * The external Onyx sync tool pushes products to the WordPress-style path
 * POST /api/v1/wp-json/onyx/v1/products. This router is a thin field-mapping
 * adapter only: all product creation/update rules, validation and persistence
 * stay in the existing ProductAdminService — nothing is duplicated here.
 *
 * Authentication is the standard admin JWT (same as the admin product CRUD
 * endpoints); the sync tool must obtain a token via POST /auth/login.
 *
 * Idempotency: products are upserted by SKU. Re-sending the same payload
 * updates the existing product instead of creating a duplicate.
 */

const firstDefined = (...values: unknown[]): unknown =>
  values.find((v) => v !== undefined && v !== null && v !== '');

const asString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined;

const asNumber = (value: unknown): number | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
};

const asBoolean = (value: unknown): boolean | undefined =>
  typeof value === 'boolean' ? value : undefined;

// Accepts both store-style (camelCase) and WooCommerce/Onyx-style
// (snake_case) field names.
const mapOnyxPayload = (raw: Record<string, unknown>): Partial<CreateProductInput> => {
  const mapped: Partial<CreateProductInput> = {};

  const assign = <K extends keyof CreateProductInput>(key: K, value: CreateProductInput[K] | undefined) => {
    if (value !== undefined) mapped[key] = value;
  };

  assign('sku', asString(firstDefined(raw.sku, raw.SKU)));
  assign('name', asString(firstDefined(raw.name, raw.title)));
  assign('nameAr', asString(firstDefined(raw.nameAr, raw.name_ar)));
  assign('description', asString(raw.description));
  assign('shortDescription', asString(firstDefined(raw.shortDescription, raw.short_description)));
  assign('barcode', asString(raw.barcode));
  assign('categoryId', asString(firstDefined(raw.categoryId, raw.category_id)));
  assign('brandId', asString(firstDefined(raw.brandId, raw.brand_id)));
  assign('basePrice', asNumber(firstDefined(raw.basePrice, raw.price, raw.regular_price)));
  assign('salePrice', asNumber(firstDefined(raw.salePrice, raw.sale_price)));
  assign('costPrice', asNumber(firstDefined(raw.costPrice, raw.cost_price)));
  assign('stockQuantity', asNumber(firstDefined(raw.stockQuantity, raw.stock_quantity)));
  assign('lowStockThreshold', asNumber(firstDefined(raw.lowStockThreshold, raw.low_stock_threshold)));
  assign('unit', asString(raw.unit));
  assign('unitQuantity', asNumber(firstDefined(raw.unitQuantity, raw.unit_quantity)));
  assign('weight', asNumber(raw.weight));
  assign('weightUnit', asString(firstDefined(raw.weightUnit, raw.weight_unit)));
  assign('isActive', asBoolean(firstDefined(raw.isActive, raw.is_active)));
  assign('isFeatured', asBoolean(firstDefined(raw.isFeatured, raw.is_featured)));
  assign('isNew', asBoolean(firstDefined(raw.isNew, raw.is_new)));

  return mapped;
};

export const syncOnyxProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const raw = (body.product ?? body) as Record<string, unknown>;

    const mapped = mapOnyxPayload(raw);
    if (!mapped.sku) {
      throw new ValidationError('sku is required for Onyx product sync');
    }

    // Ownership guard: when Skey ERP is the catalog authority, Onyx must not
    // write local stock or prices as a competing source of truth.
    if (
      mapped.stockQuantity !== undefined ||
      mapped.lowStockThreshold !== undefined ||
      mapped.basePrice !== undefined ||
      mapped.salePrice !== undefined ||
      mapped.costPrice !== undefined
    ) {
      assertLocalStockAuthority();
    }

    // Match soft-deleted rows too: a previously deleted product must be
    // restored and updated on re-sync — never block the SKU forever.
    const existing = await AppDataSource.getRepository(Product)
      .createQueryBuilder('product')
      .where('product.sku = :sku', { sku: mapped.sku })
      .withDeleted()
      .getOne();

    if (existing) {
      if (existing.deletedAt) {
        await AppDataSource.getRepository(Product).restore(existing.id);
      }
      const product = await productAdminService.updateProduct(existing.id, mapped);
      res.status(200).json({
        success: true,
        data: product,
        meta: { action: 'updated', sku: mapped.sku },
      });
      return;
    }

    const product = await productAdminService.createProduct(mapped as CreateProductInput);
    res.status(201).json({
      success: true,
      data: product,
      meta: { action: 'created', sku: mapped.sku },
    });
  } catch (error) {
    next(error);
  }
};

const router = Router();

router.post('/', authenticate as any, requireAdmin as any, syncOnyxProduct as any);

export default router;
