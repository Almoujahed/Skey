import { AppDataSource } from '../../config/database';
import { Category } from '../../models/Category';
import { Product } from '../../models/Product';
import { Brand } from '../../models/Brand';
import { ValidationError, ConflictError } from '../../utils/errors';
import { assertLocalStockAuthority } from './inventoryPort';
import { invalidatePattern } from '../skeyCache';
import slugify from 'slugify';

/**
 * Central record sync (INSERT / UPDATE / UPSERT) for Skey ERP data.
 *
 * Policy (see the Central ID Acceptance report):
 * - The central id (`id` in the payload, or `externalId`) is preserved
 *   verbatim in the `external_id` column — the link/matching key with Skey
 *   ERP. It is never rewritten and never converted between types.
 * - The local UUID primary key stays untouched: all existing relationships
 *   (order_items, carts, images) keep working.
 * - Matching order for upserts: externalId → natural key (product sku,
 *   category/brand slug). Every operation is idempotent.
 * - Referenced categories/brands must exist (resolved via central id or
 *   local id). Missing references are rejected — no fake parents are ever
 *   created to satisfy a foreign key.
 * - Price/stock fields follow the same ownership rule as every other local
 *   write: refused when Skey ERP owns inventory/prices.
 *
 * NOTE: the real Skey ERP schema/connection is still BLOCKED on the ERP
 * team. These operations accept contract-shaped records (the integration
 * types define `id: string`, deliberately type-agnostic) and preserve
 * whatever central identifier arrives, UUID or not.
 */

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const centralIdOf = (record: Record<string, unknown>): string | undefined => {
  const raw = record.externalId ?? record.id;
  if (raw === undefined || raw === null || raw === '') return undefined;
  if (typeof raw !== 'string' && typeof raw !== 'number') {
    throw new ValidationError('central id (id/externalId) must be a string or number');
  }
  const value = String(raw).trim();
  if (value === '') return undefined;
  if (value.length > 100) {
    throw new ValidationError('central id (id/externalId) must be at most 100 characters');
  }
  return value;
};

// Central records may carry their own updatedAt/lastModified timestamp. A
// replayed/stale event must not overwrite newer local state. Clock skew
// between ERP and the store is absorbed by a tolerance window; only writes
// older than that window are skipped. No schema change — Product/Category
// already carry updatedAt.
const CENTRAL_STALE_TOLERANCE_MS = 5 * 60 * 1000;

const recordTimestamp = (record: Record<string, unknown>): number | null => {
  const raw = record.updatedAt ?? record.updated_at ?? record.lastModified ?? record.last_modified;
  if (raw === undefined || raw === null || raw === '') return null;
  const ts = typeof raw === 'number' ? raw : Date.parse(String(raw));
  if (Number.isNaN(ts)) throw new ValidationError('updatedAt must be a valid date or timestamp');
  return ts;
};

const isStaleCentralWrite = (record: Record<string, unknown>, entityUpdatedAt: Date | undefined): boolean => {
  const ts = recordTimestamp(record);
  if (ts === null) return false;
  const current = entityUpdatedAt instanceof Date ? entityUpdatedAt.getTime() : NaN;
  if (!Number.isFinite(current)) return false;
  return ts + CENTRAL_STALE_TOLERANCE_MS < current;
};

const optionalString = (value: unknown, field: string, max: number): string | undefined => {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') {
    throw new ValidationError(`${field} must be a string`);
  }
  const trimmed = value.trim();
  if (trimmed.length > max) {
    throw new ValidationError(`${field} must be at most ${max} characters`);
  }
  return trimmed === '' ? undefined : trimmed;
};

const optionalNumber = (value: unknown, field: string, min: number): number | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  if (!Number.isFinite(n) || n < min) {
    throw new ValidationError(`${field} must be a number >= ${min}`);
  }
  return n;
};

// Looks up a row by external id including soft-deleted ones, so a re-synced
// record restores its previous row instead of violating the unique index.
const findByExternalId = async <T>(entity: new () => T, externalId: string): Promise<T | null> => {
  const repository = AppDataSource.getRepository(entity as any);
  const row = await repository
    .createQueryBuilder('row')
    .where('row.externalId = :externalId', { externalId })
    .withDeleted()
    .getOne();
  return (row as T) ?? null;
};

const findByField = async <T>(
  entity: new () => T,
  field: string,
  value: string
): Promise<T | null> => {
  const repository = AppDataSource.getRepository(entity as any);
  const row = await repository
    .createQueryBuilder('row')
    .where(`row.${field} = :value`, { value })
    .withDeleted()
    .getOne();
  return (row as T) ?? null;
};

const restoreIfDeleted = (row: any): void => {
  if (row && row.deletedAt) {
    row.deletedAt = null;
  }
};

const touchExternalId = (row: any, externalId: string | undefined): void => {
  // The central id is set once and never overwritten by a different value.
  if (externalId && row.externalId && row.externalId !== externalId) {
    throw new ConflictError(
      `Record already carries central id '${row.externalId}' and cannot be re-linked to '${externalId}'`
    );
  }
  if (externalId && !row.externalId) {
    row.externalId = externalId;
  }
};

const makeSlug = (base: string): string => slugify(base, { lower: true, strict: true }).slice(0, 100) || 'record';

const uniqueSlug = async <T>(entity: new () => T, base: string, selfId?: string): Promise<string> => {
  const slug = makeSlug(base);
  let candidate = slug;
  for (let counter = 2; ; counter += 1) {
    const owner = await findByField<T & { id: string }>(entity as any, 'slug', candidate);
    if (!owner || (selfId && owner.id === selfId)) return candidate;
    const suffix = `-${counter}`;
    candidate = `${slug.slice(0, 100 - suffix.length)}${suffix}`;
  }
};

const invalidateCategoryCaches = async (): Promise<void> => {
  await invalidatePattern('categories:*');
  await invalidatePattern('category-slug:*');
  await invalidatePattern('category-id:*');
  await invalidatePattern('product-categories:*');
  await invalidatePattern('category-count*');
};

const invalidateProductCaches = async (): Promise<void> => {
  await invalidatePattern('price:*');
  await invalidatePattern('stock:*');
  await invalidatePattern('products:*');
  await invalidatePattern('product-id:*');
  await invalidatePattern('product-slug:*');
  await invalidatePattern('product-count');
};

export class CentralSyncService {
  async upsertCategory(record: Record<string, unknown>): Promise<{ category: Category; action: 'created' | 'updated' }> {
    const externalId = centralIdOf(record);
    const name = optionalString(record.name, 'name', 100);
    const slugInput = optionalString(record.slug, 'slug', 100);

    if (!name && !externalId) {
      throw new ValidationError('category record needs at least a name or a central id');
    }

    const repository = AppDataSource.getRepository(Category);

    // Hierarchy support: link a synced child to its synced parent via the
    // parent's central id. The parentId column already exists — no schema change.
    const parentExternalId =
      optionalString(record.parentExternalId, 'parentExternalId', 100) ??
      (record.parent_id !== undefined ? optionalString(record.parent_id, 'parent_id', 100) : undefined);
    let resolvedParentId: string | null | undefined = undefined;
    if (parentExternalId) {
      const parent = await findByExternalId(Category, parentExternalId);
      if (!parent || parent.deletedAt) {
        throw new ValidationError(`parentExternalId '${parentExternalId}' does not reference an existing synced category`);
      }
      resolvedParentId = parent.id;
    }

    let category = externalId ? await findByExternalId(Category, externalId) : null;
    if (!category && slugInput) {
      category = await findByField(Category, 'slug', slugInput);
    }

    if (category) {
      if (isStaleCentralWrite(record, category.updatedAt)) {
        // Replay of an already-superseded central event: keep newer local state.
        return { category, action: 'updated' };
      }
      touchExternalId(category, externalId);
      if (name) category.name = name;
      if (record.nameAr !== undefined) category.nameAr = optionalString(record.nameAr, 'nameAr', 100) ?? null;
      if (record.description !== undefined) category.description = optionalString(record.description, 'description', 10_000) ?? null;
      if (record.isActive !== undefined) {
        if (typeof record.isActive !== 'boolean') throw new ValidationError('isActive must be a boolean');
        category.isActive = record.isActive;
      }
      if (resolvedParentId !== undefined && resolvedParentId !== category.parentId) {
        if (resolvedParentId === category.id) {
          throw new ValidationError('a category cannot be its own parent');
        }
        const newParent = await repository.findOne({ where: { id: resolvedParentId } });
        if (newParent && newParent.parentId === category.id) {
          throw new ValidationError('circular parent relationship detected');
        }
        category.parentId = resolvedParentId;
      }
      restoreIfDeleted(category);
      const saved = await repository.save(category);
      await invalidateCategoryCaches();
      return { category: saved, action: 'updated' };
    }

    const slug = slugInput ?? (name ? await uniqueSlug(Category, name) : undefined);
    if (!slug) {
      throw new ValidationError('category slug could not be derived: provide name or slug');
    }
    const owner = await findByField(Category, 'slug', slug);
    if (owner) {
      throw new ConflictError(`A category with slug '${slug}' already exists`);
    }

    const saved = await repository.save(
      repository.create({
        externalId: externalId ?? null,
        name: name ?? slug,
        nameAr: optionalString(record.nameAr, 'nameAr', 100) ?? null,
        slug,
        description: optionalString(record.description, 'description', 10_000) ?? null,
        isActive: typeof record.isActive === 'boolean' ? record.isActive : true,
        parentId: resolvedParentId ?? null,
      })
    );
    await invalidateCategoryCaches();
    return { category: saved, action: 'created' };
  }

  async upsertBrand(record: Record<string, unknown>): Promise<{ brand: Brand; action: 'created' | 'updated' }> {
    const externalId = centralIdOf(record);
    const name = optionalString(record.name, 'name', 100);
    const slugInput = optionalString(record.slug, 'slug', 100);

    if (!name && !externalId) {
      throw new ValidationError('brand record needs at least a name or a central id');
    }

    const repository = AppDataSource.getRepository(Brand);

    let brand = externalId ? await findByExternalId(Brand, externalId) : null;
    if (!brand && slugInput) {
      brand = await findByField(Brand, 'slug', slugInput);
    }

    if (brand) {
      touchExternalId(brand, externalId);
      if (name) brand.name = name;
      restoreIfDeleted(brand);
      const saved = await repository.save(brand);
      return { brand: saved, action: 'updated' };
    }

    const slug = slugInput ?? (name ? await uniqueSlug(Brand, name) : undefined);
    if (!slug) {
      throw new ValidationError('brand slug could not be derived: provide name or slug');
    }
    const owner = await findByField(Brand, 'slug', slug);
    if (owner) {
      throw new ConflictError(`A brand with slug '${slug}' already exists`);
    }

    const saved = await repository.save(
      repository.create({
        externalId: externalId ?? null,
        name: name ?? slug,
        slug,
        isActive: typeof record.isActive === 'boolean' ? record.isActive : true,
      })
    );
    return { brand: saved, action: 'created' };
  }

  // Resolves the local category for a product relation from either a central
  // id (categoryExternalId / category_id) or a local uuid (categoryId).
  // Returns null when the product carries no category reference at all.
  private async resolveCategoryId(record: Record<string, unknown>): Promise<string | null | undefined> {
    const centralCategoryId =
      optionalString(record.categoryExternalId, 'categoryExternalId', 100) ??
      (record.category_id !== undefined ? optionalString(record.category_id, 'category_id', 100) : undefined);
    const localCategoryId = optionalString(record.categoryId, 'categoryId', 100);

    if (!centralCategoryId && !localCategoryId) {
      return record.categoryId === null ? null : undefined; // explicit clear vs absent
    }

    if (centralCategoryId) {
      const category = await findByExternalId(Category, centralCategoryId);
      if (!category || category.deletedAt) {
        throw new ValidationError(
          `categoryExternalId '${centralCategoryId}' does not reference an existing synced category`
        );
      }
      if (!category.isActive) {
        throw new ValidationError(`categoryExternalId '${centralCategoryId}' references an inactive synced category`);
      }
      return category.id;
    }

    if (localCategoryId) {
      if (!UUID_REGEX.test(localCategoryId)) {
        throw new ValidationError('categoryId must be a valid UUID');
      }
      const category = await AppDataSource.getRepository(Category).findOne({ where: { id: localCategoryId } });
      if (!category) {
        throw new ValidationError(`categoryId '${localCategoryId}' does not reference an existing category`);
      }
      if (!category.isActive) {
        throw new ValidationError(`categoryId '${localCategoryId}' references an inactive category`);
      }
      return category.id;
    }

    return undefined;
  }

  private async resolveBrandId(record: Record<string, unknown>): Promise<string | null | undefined> {
    const centralBrandId =
      optionalString(record.brandExternalId, 'brandExternalId', 100) ??
      (record.brand_id !== undefined ? optionalString(record.brand_id, 'brand_id', 100) : undefined);

    if (!centralBrandId) return undefined;
    const brand = await findByExternalId(Brand, centralBrandId);
    if (!brand || brand.deletedAt) {
      throw new ValidationError(`brandExternalId '${centralBrandId}' does not reference an existing synced brand`);
    }
    return brand.id;
  }

  async upsertProduct(record: Record<string, unknown>): Promise<{ product: Product; action: 'created' | 'updated' }> {
    const externalId = centralIdOf(record);
    const sku = optionalString(record.sku, 'sku', 100);
    const name = optionalString(record.name, 'name', 255);

    if (!sku && !externalId) {
      throw new ValidationError('product record needs at least a sku or a central id');
    }

    // Price/stock fields are central-owned data: same ownership rule as the
    // admin and Onyx write paths.
    const wantsStockWrite = record.stockQuantity !== undefined || record.stock_quantity !== undefined;
    const wantsPriceWrite =
      record.basePrice !== undefined || record.price !== undefined || record.regular_price !== undefined ||
      record.salePrice !== undefined || record.sale_price !== undefined;
    if (wantsStockWrite || wantsPriceWrite) {
      assertLocalStockAuthority();
    }

    const repository = AppDataSource.getRepository(Product);

    let product = externalId ? await findByExternalId(Product, externalId) : null;
    if (!product && sku) {
      product = await findByField(Product, 'sku', sku);
    }

    if (product && isStaleCentralWrite(record, product.updatedAt)) {
      // Replay of an already-superseded central event: keep newer local state.
      return { product, action: 'updated' };
    }

    const categoryId = await this.resolveCategoryId(record);
    const brandId = await this.resolveBrandId(record);

    const basePrice = optionalNumber(
      record.basePrice ?? record.price ?? record.regular_price,
      'basePrice',
      0.01
    );
    const salePrice = optionalNumber(record.salePrice ?? record.sale_price, 'salePrice', 0);
    const stockQuantity = optionalNumber(record.stockQuantity ?? record.stock_quantity, 'stockQuantity', 0);
    const priceVersion = optionalString(record.priceVersion ?? record.price_version, 'priceVersion', 64);

    if (product) {
      touchExternalId(product, externalId);
      if (sku) product.sku = sku;
      if (name) product.name = name;
      if (basePrice !== undefined) product.basePrice = basePrice;
      if (salePrice !== undefined) product.salePrice = salePrice;
      if (stockQuantity !== undefined) product.stockQuantity = stockQuantity;
      if (priceVersion !== undefined) product.priceVersion = priceVersion;
      if (categoryId !== undefined) product.categoryId = categoryId ?? product.categoryId;
      if (brandId !== undefined) product.brandId = brandId;
      if (typeof record.isActive === 'boolean') product.isActive = record.isActive;
      restoreIfDeleted(product);
      const saved = await repository.save(product);
      await invalidateProductCaches();
      return { product: saved, action: 'updated' };
    }

    if (!sku || !name) {
      throw new ValidationError('creating a product requires sku and name');
    }
    if (basePrice === undefined) {
      throw new ValidationError('creating a product requires a price (basePrice/price/regular_price)');
    }
    if (categoryId === undefined || categoryId === null) {
      throw new ValidationError('creating a product requires a category reference (categoryExternalId or categoryId)');
    }

    const slug = await uniqueSlug(Product, name);
    const saved = await repository.save(
      repository.create({
        externalId: externalId ?? null,
        sku,
        name,
        slug,
        categoryId,
        brandId: brandId ?? null,
        basePrice,
        salePrice: salePrice ?? null,
        stockQuantity: stockQuantity ?? 0,
        priceVersion: priceVersion ?? null,
        unit: optionalString(record.unit, 'unit', 50) ?? 'piece',
        isActive: typeof record.isActive === 'boolean' ? record.isActive : true,
      })
    );
    await invalidateProductCaches();
    return { product: saved, action: 'created' };
  }

  async lookup(entity: string, externalId: string): Promise<Category | Product | Brand | null> {
    if (typeof externalId !== 'string' || externalId.trim() === '' || externalId.length > 100) {
      throw new ValidationError('externalId must be a non-empty string of at most 100 characters');
    }
    switch (entity) {
      case 'category':
        return findByExternalId(Category, externalId);
      case 'product':
        return findByExternalId(Product, externalId);
      case 'brand':
        return findByExternalId(Brand, externalId);
      default:
        throw new ValidationError(`entity must be one of: category, product, brand — got '${entity}'`);
    }
  }
}

export const centralSyncService = new CentralSyncService();
