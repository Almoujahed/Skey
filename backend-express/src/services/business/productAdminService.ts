import { AppDataSource } from '../../config/database';
import { Product } from '../../models/Product';
import { Category } from '../../models/Category';
import { Brand } from '../../models/Brand';
import { ValidationError, NotFoundError, ConflictError, CategoryMappingNotFoundError } from '../../utils/errors';
import logger from '../../config/logger';
import { invalidatePattern } from '../skeyCache';
import { assertLocalStockAuthority } from './inventoryPort';
import slugify from 'slugify';

const MAX_BULK_ITEMS = 500;
const MAX_PRICE = 99999999.99; // decimal(10,2) limit
const MAX_STOCK = 999999999;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface CreateProductInput {
  sku: string;
  name: string;
  /** Local category UUID (legacy contract — the React 18 admin sends this). */
  categoryId?: string;
  /** Alternative category identifier for the React 19 admin: unique slug. */
  categorySlug?: string;
  /** Alternative category identifier: the central Skey ERP external id. */
  categoryExternalId?: string;
  basePrice: number;
  unit: string;
  slug?: string;
  barcode?: string;
  nameAr?: string;
  description?: string;
  descriptionAr?: string;
  shortDescription?: string;
  shortDescriptionAr?: string;
  subCategoryId?: string;
  brandId?: string;
  supplierId?: string;
  salePrice?: number;
  costPrice?: number;
  taxRate?: number;
  taxAmount?: number;
  weight?: number;
  weightUnit?: string;
  dimensions?: string;
  unitQuantity?: number;
  minOrderQuantity?: number;
  maxOrderQuantity?: number;
  stockQuantity?: number;
  lowStockThreshold?: number;
  isInStock?: boolean;
  isActive?: boolean;
  isFeatured?: boolean;
  isNew?: boolean;
  isOrganic?: boolean;
  isVegetarian?: boolean;
  isGlutenFree?: boolean;
  allergens?: string[];
  ingredients?: string;
  ingredientsAr?: string;
  nutritionFacts?: Record<string, unknown>;
  storageInstructions?: string;
  storageInstructionsAr?: string;
  shelfLifeDays?: number;
  originCountry?: string;
  tags?: string[];
  metaTitle?: string;
  metaDescription?: string;
  metadata?: Record<string, unknown>;
}

export type UpdateProductInput = Partial<CreateProductInput>;

export interface BulkPriceUpdateItem {
  productId: string;
  price?: number;
  percentage?: number;
}

export interface BulkStockUpdateItem {
  productId: string;
  quantity?: number;
  adjustment?: number;
}

export type BulkPriceResult =
  | { productId: string; success: true; price: number }
  | { productId: string; success: false; error: string };

export type BulkStockResult =
  | { productId: string; success: true; stockQuantity: number }
  | { productId: string; success: false; error: string };

const hasMoreThanTwoDecimals = (value: number): boolean => {
  const scaled = value * 100;
  return Math.abs(scaled - Math.round(scaled)) > 1e-9;
};

const round2 = (value: number): number => Math.round(value * 100) / 100;

const findDuplicates = (ids: string[]): string[] => {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) {
      duplicates.add(id);
    } else {
      seen.add(id);
    }
  }
  return [...duplicates];
};

const assertUpdatesArray = (updates: unknown): void => {
  if (!Array.isArray(updates) || updates.length === 0) {
    throw new ValidationError('updates must be a non-empty array');
  }
  if (updates.length > MAX_BULK_ITEMS) {
    throw new ValidationError(`updates exceeds the maximum of ${MAX_BULK_ITEMS} items`);
  }
};

const assertNoDuplicates = (updates: { productId?: unknown }[]): void => {
  const ids = updates
    .filter((u) => typeof u?.productId === 'string' && (u.productId as string).trim() !== '')
    .map((u) => u.productId as string);
  const duplicates = findDuplicates(ids);
  if (duplicates.length > 0) {
    throw new ValidationError(`Duplicate productId values: ${duplicates.join(', ')}`);
  }
};

const validatePriceItem = (item: BulkPriceUpdateItem): string | null => {
  if (!item || typeof item.productId !== 'string' || item.productId.trim() === '') {
    return 'productId must be a non-empty string';
  }
  const hasPrice = item.price !== undefined;
  const hasPercentage = item.percentage !== undefined;
  if (hasPrice === hasPercentage) {
    return 'Exactly one of price or percentage is required';
  }
  if (hasPrice) {
    const price = item.price as number;
    if (typeof price !== 'number' || !Number.isFinite(price)) {
      return 'price must be a finite number';
    }
    if (price <= 0) {
      return 'price must be greater than 0';
    }
    if (price > MAX_PRICE) {
      return `price must be less than or equal to ${MAX_PRICE}`;
    }
    if (hasMoreThanTwoDecimals(price)) {
      return 'price must have at most 2 decimal places';
    }
  } else {
    const percentage = item.percentage as number;
    if (typeof percentage !== 'number' || !Number.isFinite(percentage)) {
      return 'percentage must be a finite number';
    }
    if (percentage < -99 || percentage > 1000) {
      return 'percentage must be between -99 and 1000';
    }
  }
  return null;
};

const validateStockItem = (item: BulkStockUpdateItem): string | null => {
  if (!item || typeof item.productId !== 'string' || item.productId.trim() === '') {
    return 'productId must be a non-empty string';
  }
  const hasQuantity = item.quantity !== undefined;
  const hasAdjustment = item.adjustment !== undefined;
  if (hasQuantity === hasAdjustment) {
    return 'Exactly one of quantity or adjustment is required';
  }
  if (hasQuantity) {
    const quantity = item.quantity as number;
    if (typeof quantity !== 'number' || !Number.isFinite(quantity)) {
      return 'quantity must be a finite number';
    }
    if (!Number.isInteger(quantity)) {
      return 'quantity must be an integer';
    }
    if (quantity < 0 || quantity > MAX_STOCK) {
      return `quantity must be between 0 and ${MAX_STOCK}`;
    }
  } else {
    const adjustment = item.adjustment as number;
    if (typeof adjustment !== 'number' || !Number.isFinite(adjustment)) {
      return 'adjustment must be a finite number';
    }
    if (!Number.isInteger(adjustment)) {
      return 'adjustment must be an integer';
    }
    if (adjustment === 0) {
      return 'adjustment must be a non-zero integer';
    }
  }
  return null;
};

const assertNonEmptyString = (value: unknown, field: string): string => {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ValidationError(`${field} must be a non-empty string`);
  }
  return value.trim();
};

const assertOptionalNonEmptyString = (value: unknown, field: string): string | undefined => {
  if (value === undefined || value === null) {
    return undefined;
  }
  return assertNonEmptyString(value, field);
};

const assertOptionalNumber = (value: unknown, field: string, opts: { min?: number; max?: number; integer?: boolean; maxDecimals?: number } = {}): number | undefined => {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new ValidationError(`${field} must be a finite number`);
  }
  if (opts.integer && !Number.isInteger(value)) {
    throw new ValidationError(`${field} must be an integer`);
  }
  if (opts.maxDecimals !== undefined && hasMoreThanTwoDecimals(value)) {
    throw new ValidationError(`${field} must have at most ${opts.maxDecimals} decimal place(s)`);
  }
  if (opts.min !== undefined && value < opts.min) {
    throw new ValidationError(`${field} must be at least ${opts.min}`);
  }
  if (opts.max !== undefined && value > opts.max) {
    throw new ValidationError(`${field} must be at most ${opts.max}`);
  }
  return value;
};

const assertOptionalBoolean = (value: unknown, field: string): boolean | undefined => {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value !== 'boolean') {
    throw new ValidationError(`${field} must be a boolean`);
  }
  return value;
};

const assertOptionalStringArray = (value: unknown, field: string): string[] | undefined => {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
    throw new ValidationError(`${field} must be an array of strings`);
  }
  return value;
};

const assertUuid = (value: unknown, field: string): string => {
  if (typeof value !== 'string' || !UUID_RE.test(value)) {
    throw new ValidationError(`${field} must be a valid UUID`);
  }
  return value;
};

const assertOptionalUuid = (value: unknown, field: string): string | undefined => {
  if (value === undefined || value === null) {
    return undefined;
  }
  return assertUuid(value, field);
};

const makeSlug = (name: string): string => slugify(name, { lower: true, strict: true });

/**
 * Product admin business service.
 *
 * Handles admin-only product mutations: bulk price/stock updates and
 * single-product create/update/delete. All writes go through TypeORM
 * transactions/repositories and only ever touch declared Product entity
 * fields on the products table.
 */
export class ProductAdminService {
  /**
   * Unified category identifier resolution — the single gate for category
   * references in product create/update. Accepts, in priority order:
   *   1. categoryId         — must be a genuine UUID referencing an existing
   *                           category (never a slug/name smuggled in)
   *   2. categorySlug       — resolved through the unique slug column
   *   3. categoryExternalId — resolved through the central ERP external_id
   * Returns the local categories.id, or undefined when no identifier was
   * sent. Conflicting identifiers pointing at different categories are
   * rejected with 400. Nothing is ever auto-created or guessed.
   */
  /**
   * Synchronous format pre-check — throws 400 on malformed identifiers
   * before any database access (keeps pure validation testable without a
   * connection and preserves the original updateProduct precedence).
   */
  private assertCategoryIdentifierFormats(input: {
    categoryId?: unknown;
    categorySlug?: unknown;
    categoryExternalId?: unknown;
  }): void {
    const present = (v: unknown) => v !== undefined && v !== null && v !== '';
    if (present(input?.categoryId) && (typeof input.categoryId !== 'string' || !UUID_RE.test(input.categoryId))) {
      throw new ValidationError(
        'categoryId must be a valid UUID — use categorySlug or categoryExternalId for non-UUID identifiers'
      );
    }
    if (present(input?.categorySlug) && (typeof input.categorySlug !== 'string' || input.categorySlug.trim() === '')) {
      throw new ValidationError('categorySlug must be a non-empty string');
    }
    if (
      present(input?.categoryExternalId) &&
      (typeof input.categoryExternalId !== 'string' ||
        input.categoryExternalId.trim() === '' ||
        input.categoryExternalId.length > 100)
    ) {
      throw new ValidationError('categoryExternalId must be a non-empty string of at most 100 characters');
    }
  }

  private async resolveCategoryIdentifier(input: {
    categoryId?: unknown;
    categorySlug?: unknown;
    categoryExternalId?: unknown;
    category?: unknown;
    category_id?: unknown;
    category_slug?: unknown;
    category_external_id?: unknown;
  }): Promise<string | undefined> {
    // Contract alignment with central-sync: accept snake_case aliases and
    // numeric ERP identifiers (converted to string, never UUID-coerced).
    const str = (v: unknown): unknown =>
      typeof v === 'number' && Number.isFinite(v) ? String(v) : v;
    let rawId = str(input?.categoryId);
    let rawSlug = str(input?.categorySlug ?? input?.category_slug);
    let rawExternal = str(input?.categoryExternalId ?? input?.category_external_id);

    // Snake-case category_id: UUID → local categoryId; non-UUID (e.g. numeric
    // ERP category id) → central categoryExternalId lookup.
    const snakeCatId = str(input?.category_id);
    const snakePresent = snakeCatId !== undefined && snakeCatId !== null && snakeCatId !== '';
    if (snakePresent) {
      if (typeof snakeCatId === 'string' && UUID_RE.test(snakeCatId)) {
        if (rawId === undefined || rawId === null || rawId === '') rawId = snakeCatId;
      } else if (rawExternal === undefined || rawExternal === null || rawExternal === '') {
        rawExternal = snakeCatId;
      }
    }

    // Case C — the built storefront's product contract carries a nested
    // `category` (object or plain string). Extract the identifier from it
    // instead of inventing a new contract: string → UUID or slug;
    // object → id / externalId / slug by priority.
    const rawCategory = (input as Record<string, unknown>)?.category;
    if (rawCategory !== undefined && rawCategory !== null && rawCategory !== '') {
      if (typeof rawCategory === 'string') {
        if (UUID_RE.test(rawCategory)) rawId = rawId ?? rawCategory;
        else rawSlug = rawSlug ?? rawCategory;
      } else if (typeof rawCategory === 'object' && !Array.isArray(rawCategory)) {
        const c = rawCategory as Record<string, unknown>;
        const cId = str(c.id);
        const cExt = str(c.externalId ?? c.external_id ?? c.category_id);
        const cSlug = str(c.slug);
        if (cId !== undefined && cId !== null && cId !== '') rawId = rawId ?? cId;
        if (cExt !== undefined && cExt !== null && cExt !== '') rawExternal = rawExternal ?? cExt;
        if (cSlug !== undefined && cSlug !== null && cSlug !== '') rawSlug = rawSlug ?? cSlug;
      } else {
        throw new ValidationError('category must be a string or an object with id/externalId/slug');
      }
    }

    const present = (v: unknown) => v !== undefined && v !== null && v !== '';
    const hasId = present(rawId);
    const hasSlug = present(rawSlug);
    const hasExternal = present(rawExternal);
    if (!hasId && !hasSlug && !hasExternal) {
      // Field names only (never values): lets operators see the exact payload
      // shape an external sync client sent when category resolution fails.
      console.warn(
        `⚠️ Category reference missing in product payload; received field names: ${Object.keys(input ?? {}).join(', ')}`
      );
      return undefined;
    }

    this.assertCategoryIdentifierFormats({ categoryId: rawId, categorySlug: rawSlug, categoryExternalId: rawExternal });

    const categoryRepository = AppDataSource.getRepository(Category);
    const resolved: string[] = [];
    const ensureActive = (category: Category, identifier: string, value: string) => {
      if (!category.isActive) {
        throw new ValidationError(`${identifier} '${value}' references an inactive category`);
      }
      resolved.push(category.id);
    };

    if (hasId) {
      const category = await categoryRepository.findOne({ where: { id: rawId as string } });
      if (!category) {
        throw new CategoryMappingNotFoundError('categoryId', String(rawId));
      }
      ensureActive(category, 'categoryId', String(rawId));
    }

    if (hasSlug) {
      const slug = (rawSlug as string).trim();
      const category = await categoryRepository.findOne({ where: { slug } });
      if (!category) {
        throw new CategoryMappingNotFoundError('categorySlug', slug);
      }
      ensureActive(category, 'categorySlug', slug);
    }

    if (hasExternal) {
      const externalId = (rawExternal as string).trim();
      const category = await categoryRepository.findOne({ where: { externalId } });
      if (!category) {
        throw new CategoryMappingNotFoundError('categoryExternalId', externalId);
      }
      ensureActive(category, 'categoryExternalId', externalId);
    }

    const distinct = [...new Set(resolved)];
    if (distinct.length > 1) {
      throw new ValidationError(
        'Conflicting category identifiers: categoryId/categorySlug/categoryExternalId/category point to different categories'
      );
    }
    return distinct[0];
  }

  async bulkPriceUpdate(updates: BulkPriceUpdateItem[]): Promise<{ results: BulkPriceResult[] }> {
    // Price ownership: local price writes are refused when Skey ERP owns the
    // catalog — same rule as stock writes.
    assertLocalStockAuthority();
    assertUpdatesArray(updates);
    assertNoDuplicates(updates);

    const results: BulkPriceResult[] = [];
    const candidates: BulkPriceUpdateItem[] = [];
    for (const update of updates) {
      const itemError = validatePriceItem(update);
      if (itemError) {
        const productId = typeof update?.productId === 'string' ? update.productId : '';
        results.push({ productId, success: false, error: itemError });
      } else {
        candidates.push({ productId: update.productId, price: update.price, percentage: update.percentage });
      }
    }

    try {
      await AppDataSource.transaction(async (manager) => {
        const productRepository = manager.getRepository(Product);
        const toApply: { product: Product; newPrice: number }[] = [];

        for (const candidate of candidates) {
          const product = await productRepository.findOne({ where: { id: candidate.productId } });
          if (!product) {
            results.push({ productId: candidate.productId, success: false, error: 'Product not found' });
            continue;
          }
          if (!product.isActive) {
            results.push({ productId: candidate.productId, success: false, error: 'Product is inactive' });
            continue;
          }

          const currentPrice = Number(product.basePrice);
          const newPrice =
            candidate.price !== undefined
              ? round2(candidate.price as number)
              : round2(currentPrice * (1 + (candidate.percentage as number) / 100));

          if (newPrice <= 0 || newPrice > MAX_PRICE) {
            results.push({
              productId: candidate.productId,
              success: false,
              error: `Computed price ${newPrice} is out of range (0, ${MAX_PRICE}]`,
            });
            continue;
          }

          toApply.push({ product, newPrice });
        }

        for (const entry of toApply) {
          entry.product.basePrice = entry.newPrice;
          await productRepository.save(entry.product);
          results.push({ productId: entry.product.id, success: true, price: entry.newPrice });
        }
      });
    } catch (error) {
      // Transaction rolled back: nothing was persisted, mark candidates failed.
      const settled = new Set(results.filter((r) => !r.success).map((r) => r.productId));
      for (const candidate of candidates) {
        if (!settled.has(candidate.productId)) {
          results.push({ productId: candidate.productId, success: false, error: 'Transaction failed and was rolled back' });
        }
      }
      logger.error('Bulk price update transaction failed', { error: (error as Error).message });
    }

    const succeeded = results.filter((r) => r.success).length;
    logger.info(`Bulk price update completed: ${succeeded} succeeded, ${results.length - succeeded} failed`);

    await this.invalidateProductCaches();
    return { results };
  }

  async bulkStockUpdate(updates: BulkStockUpdateItem[]): Promise<{ results: BulkStockResult[] }> {
    // Ownership guard: when Skey ERP is the inventory authority, the local
    // admin stock update must not write a competing source of truth.
    assertLocalStockAuthority();
    assertUpdatesArray(updates);
    assertNoDuplicates(updates);

    const results: BulkStockResult[] = [];
    const candidates: BulkStockUpdateItem[] = [];
    for (const update of updates) {
      const itemError = validateStockItem(update);
      if (itemError) {
        const productId = typeof update?.productId === 'string' ? update.productId : '';
        results.push({ productId, success: false, error: itemError });
      } else {
        candidates.push({ productId: update.productId, quantity: update.quantity, adjustment: update.adjustment });
      }
    }

    try {
      await AppDataSource.transaction(async (manager) => {
        const productRepository = manager.getRepository(Product);
        const toApply: { product: Product; newStock: number }[] = [];

        for (const candidate of candidates) {
          const product = await productRepository.findOne({ where: { id: candidate.productId } });
          if (!product) {
            results.push({ productId: candidate.productId, success: false, error: 'Product not found' });
            continue;
          }
          if (!product.isActive) {
            results.push({ productId: candidate.productId, success: false, error: 'Product is inactive' });
            continue;
          }

          const currentStock = Number(product.stockQuantity);
          const newStock =
            candidate.quantity !== undefined
              ? (candidate.quantity as number)
              : currentStock + (candidate.adjustment as number);

          if (candidate.adjustment !== undefined && newStock < 0) {
            results.push({
              productId: candidate.productId,
              success: false,
              error: `Adjustment would result in negative stock (current: ${currentStock}, adjustment: ${candidate.adjustment})`,
            });
            continue;
          }

          toApply.push({ product, newStock });
        }

        for (const entry of toApply) {
          entry.product.stockQuantity = entry.newStock;
          await productRepository.save(entry.product);
          results.push({ productId: entry.product.id, success: true, stockQuantity: entry.newStock });
        }
      });
    } catch (error) {
      const settled = new Set(results.filter((r) => !r.success).map((r) => r.productId));
      for (const candidate of candidates) {
        if (!settled.has(candidate.productId)) {
          results.push({ productId: candidate.productId, success: false, error: 'Transaction failed and was rolled back' });
        }
      }
      logger.error('Bulk stock update transaction failed', { error: (error as Error).message });
    }

    const succeeded = results.filter((r) => r.success).length;
    logger.info(`Bulk stock update completed: ${succeeded} succeeded, ${results.length - succeeded} failed`);

    await this.invalidateProductCaches();
    return { results };
  }

  async createProduct(input: CreateProductInput): Promise<Product> {
    const sku = assertNonEmptyString(input?.sku, 'sku');
    if (sku.length > 100) {
      throw new ValidationError('sku must be at most 100 characters');
    }
    const name = assertNonEmptyString(input?.name, 'name');
    if (name.length > 255) {
      throw new ValidationError('name must be at most 255 characters');
    }
    const basePrice = assertOptionalNumber(input?.basePrice, 'basePrice', { min: 0.01, max: MAX_PRICE, maxDecimals: 2 });
    if (basePrice === undefined) {
      throw new ValidationError('basePrice is required');
    }
    const unit = assertNonEmptyString(input?.unit, 'unit');
    if (unit.length > 50) {
      throw new ValidationError('unit must be at most 50 characters');
    }
    const providedSlug = assertOptionalNonEmptyString(input?.slug, 'slug');
    const validated = this.validateOptionalProductFields(input as unknown as Record<string, unknown>);

    // Category resolution runs after all format validations so pure
    // validation errors never touch the database (matches previous order).
    const categoryId = await this.resolveCategoryIdentifier(input);
    if (!categoryId) {
      throw new ValidationError('categoryId is required — provide categoryId (UUID), categorySlug, categoryExternalId, or a category object (or snake_case category_id / category_external_id / category_slug)');
    }

    // Stock ownership: initial stock is a local-truth write — refuse it when
    // Skey ERP owns inventory.
    if (validated.stockQuantity !== undefined) {
      assertLocalStockAuthority();
    }

    const productRepository = AppDataSource.getRepository(Product);

    if (validated.brandId !== undefined) {
      const brand = await AppDataSource.getRepository(Brand).findOne({ where: { id: validated.brandId as string } });
      if (!brand) {
        throw new ValidationError('brandId does not reference an existing brand');
      }
    }

    const skuOwner = await productRepository.findOne({ where: { sku } });
    if (skuOwner) {
      throw new ConflictError(`A product with sku '${sku}' already exists`);
    }

    // Arabic-only names slugify to an empty string — fall back to the SKU so
    // ERP-synced products with Arabic names never fail validation.
    const slug = providedSlug ?? (makeSlug(name) || makeSlug(sku) || `product-${Date.now()}`);
    if (!slug) {
      throw new ValidationError('slug could not be generated from name; provide slug explicitly');
    }
    const slugOwner = await productRepository.findOne({ where: { slug } });
    if (slugOwner) {
      if (providedSlug) {
        throw new ConflictError(`A product with slug '${slug}' already exists`);
      }
      throw new ConflictError(`Generated slug '${slug}' is already taken; provide slug explicitly`);
    }

    const product = productRepository.create({
      sku,
      name,
      categoryId,
      basePrice,
      unit,
      slug,
      ...(validated as Record<string, unknown>),
    });

    const saved = await AppDataSource.transaction(async (manager) => {
      return manager.getRepository(Product).save(product);
    });

    logger.info(`Product created: ${saved.id} (${saved.sku})`);
    await this.invalidateProductCaches();
    return saved;
  }

  async updateProduct(id: string, input: UpdateProductInput): Promise<Product> {
    const productId = assertUuid(id, 'Product id');
    // Format pre-check before any database access (validation contract).
    this.assertCategoryIdentifierFormats((input ?? {}) as UpdateProductInput);
    const validated = this.validateOptionalProductFields((input ?? {}) as unknown as Record<string, unknown>, { partial: true });

    // Stock/price ownership: local writes are refused when Skey ERP owns them.
    if (
      validated.stockQuantity !== undefined ||
      validated.basePrice !== undefined ||
      validated.salePrice !== undefined ||
      validated.costPrice !== undefined
    ) {
      assertLocalStockAuthority();
    }

    const productRepository = AppDataSource.getRepository(Product);
    const product = await productRepository.findOne({ where: { id: productId } });
    if (!product) {
      throw new NotFoundError('Product');
    }

    if (validated.sku !== undefined && validated.sku !== product.sku) {
      const skuOwner = await productRepository.findOne({ where: { sku: validated.sku as string } });
      if (skuOwner && skuOwner.id !== product.id) {
        throw new ConflictError(`A product with sku '${validated.sku}' already exists`);
      }
      product.sku = validated.sku as string;
    }
    if (validated.slug !== undefined && validated.slug !== product.slug) {
      const slugOwner = await productRepository.findOne({ where: { slug: validated.slug as string } });
      if (slugOwner && slugOwner.id !== product.id) {
        throw new ConflictError(`A product with slug '${validated.slug}' already exists`);
      }
      product.slug = validated.slug as string;
    }
    // Category reassignment goes through the unified resolver (UUID /
    // categorySlug / categoryExternalId). When the request carries no
    // category identifier at all, the product keeps its current category.
    const resolvedCategoryId = await this.resolveCategoryIdentifier(input ?? {});
    if (resolvedCategoryId !== undefined && resolvedCategoryId !== product.categoryId) {
      product.categoryId = resolvedCategoryId;
    }
    if (validated.brandId !== undefined && validated.brandId !== product.brandId) {
      const brand = await AppDataSource.getRepository(Brand).findOne({ where: { id: validated.brandId as string } });
      if (!brand) {
        throw new ValidationError('brandId does not reference an existing brand');
      }
    }

    for (const [key, value] of Object.entries(validated)) {
      if (key === 'sku' || key === 'slug' || key === 'categoryId') {
        continue;
      }
      if (value !== undefined) {
        (product as unknown as Record<string, unknown>)[key] = value;
      }
    }

    const saved = await AppDataSource.transaction(async (manager) => {
      return manager.getRepository(Product).save(product);
    });

    logger.info(`Product updated: ${saved.id}`);
    await this.invalidateProductCaches();
    return saved;
  }

  async deleteProduct(id: string): Promise<{ productId: string; deleted: true }> {
    const productId = assertUuid(id, 'Product id');

    const productRepository = AppDataSource.getRepository(Product);
    const product = await productRepository.findOne({ where: { id: productId } });
    if (!product) {
      throw new NotFoundError('Product');
    }

    await AppDataSource.transaction(async (manager) => {
      await manager.getRepository(Product).softDelete(product.id);
    });

    logger.info(`Product soft-deleted: ${product.id} (${product.sku})`);
    await this.invalidateProductCaches();
    return { productId: product.id, deleted: true };
  }

  /**
   * Validates optional Product entity fields and returns the camelCase
   * property values ready to assign. When `partial` is false the caller
   * must have validated required fields beforehand.
   */
  private validateOptionalProductFields(
    input: Record<string, unknown>,
    _opts: { partial?: boolean } = {}
  ): Record<string, unknown> {
    const out: Record<string, unknown> = {};

    const optionalStrings: [string, number][] = [
      ['name', 255],
      ['unit', 50],
      ['barcode', 100],
      ['nameAr', 255],
      ['description', Number.MAX_SAFE_INTEGER],
      ['descriptionAr', Number.MAX_SAFE_INTEGER],
      ['shortDescription', Number.MAX_SAFE_INTEGER],
      ['shortDescriptionAr', Number.MAX_SAFE_INTEGER],
      ['dimensions', Number.MAX_SAFE_INTEGER],
      ['weightUnit', 10],
      ['ingredients', Number.MAX_SAFE_INTEGER],
      ['ingredientsAr', Number.MAX_SAFE_INTEGER],
      ['storageInstructions', Number.MAX_SAFE_INTEGER],
      ['storageInstructionsAr', Number.MAX_SAFE_INTEGER],
      ['originCountry', 100],
      ['metaTitle', 200],
      ['metaDescription', Number.MAX_SAFE_INTEGER],
    ];
    for (const [field, maxLength] of optionalStrings) {
      const value = assertOptionalNonEmptyString(input[field], field);
      if (value !== undefined) {
        if (maxLength !== Number.MAX_SAFE_INTEGER && value.length > maxLength) {
          throw new ValidationError(`${field} must be at most ${maxLength} characters`);
        }
        out[field] = value;
      }
    }

    for (const field of ['subCategoryId', 'brandId', 'supplierId']) {
      const value = assertOptionalUuid(input[field], field);
      if (value !== undefined) {
        out[field] = value;
      }
    }

    const optionalNumbers: [string, { min?: number; max?: number; integer?: boolean; maxDecimals?: number }][] = [
      ['basePrice', { min: 0.01, max: MAX_PRICE, maxDecimals: 2 }],
      ['salePrice', { min: 0.01, max: MAX_PRICE, maxDecimals: 2 }],
      ['costPrice', { min: 0, max: MAX_PRICE, maxDecimals: 2 }],
      ['taxRate', { min: 0, max: 100, maxDecimals: 2 }],
      ['taxAmount', { min: 0, max: MAX_PRICE, maxDecimals: 2 }],
      ['weight', { min: 0 }],
      ['unitQuantity', { min: 0 }],
      ['minOrderQuantity', { min: 1, integer: true }],
      ['maxOrderQuantity', { min: 1, integer: true }],
      ['stockQuantity', { min: 0, integer: true, max: MAX_STOCK }],
      ['lowStockThreshold', { min: 0, integer: true }],
      ['shelfLifeDays', { min: 0, integer: true }],
    ];
    for (const [field, opts] of optionalNumbers) {
      const value = assertOptionalNumber(input[field], field, opts);
      if (value !== undefined) {
        out[field] = value;
      }
    }

    for (const field of [
      'isInStock',
      'isActive',
      'isFeatured',
      'isNew',
      'isOrganic',
      'isVegetarian',
      'isGlutenFree',
    ]) {
      const value = assertOptionalBoolean(input[field], field);
      if (value !== undefined) {
        out[field] = value;
      }
    }

    for (const field of ['allergens', 'tags']) {
      const value = assertOptionalStringArray(input[field], field);
      if (value !== undefined) {
        out[field] = value;
      }
    }

    for (const field of ['nutritionFacts', 'metadata']) {
      const value = input[field];
      if (value !== undefined && value !== null) {
        if (typeof value !== 'object' || Array.isArray(value)) {
          throw new ValidationError(`${field} must be an object`);
        }
        out[field] = value;
      }
    }

    return out;
  }

  private async invalidateProductCaches(): Promise<void> {
    // Safe to call when Redis is down (skeyCache swallows errors internally).
    await invalidatePattern('price:*');
    await invalidatePattern('stock:*');
    await invalidatePattern('products:*');
    await invalidatePattern('product-id:*');
    await invalidatePattern('product-slug:*');
    await invalidatePattern('product-count');
  }
}

export const productAdminService = new ProductAdminService();
