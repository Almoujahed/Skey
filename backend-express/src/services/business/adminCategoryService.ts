import { AppDataSource } from '../../config/database';
import { Category } from '../../models/Category';
import { ValidationError, NotFoundError, ConflictError } from '../../utils/errors';
import { invalidatePattern } from '../skeyCache';
import { SKEY_ENABLED, isSkeyProductionMode } from '../../config/skeyDatabase';
import slugify from 'slugify';

/**
 * When Skey ERP is the catalog authority, a locally created category would
 * be invisible by design (reads come from ERP) — a phantom success. Refuse
 * the write loudly instead; categories must be created in Skey ERP and they
 * surface here through the integration gateway.
 */
const assertLocalCatalogAuthority = (): void => {
  if (SKEY_ENABLED && isSkeyProductionMode()) {
    throw new ValidationError(
      'Local category writes are disabled: Skey ERP is the source of truth for categories. Create the category in Skey ERP and it will appear through the integration.'
    );
  }
};

/**
 * Admin category management.
 *
 * Category READS flow through the Skey data gateway (local DB today, Skey ERP
 * when enabled). These admin write endpoints manage the local categories
 * table — the same source the gateway's local fallback reads.
 */

const MAX_NAME = 100;

const assertNonEmptyString = (value: unknown, field: string): string => {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ValidationError(`${field} is required`);
  }
  return value.trim();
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

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const assertOptionalUuid = (value: unknown, field: string): string | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string' || !UUID_REGEX.test(value)) {
    throw new ValidationError(`${field} must be a valid UUID`);
  }
  return value;
};

const optionalBoolean = (value: unknown, field: string): boolean | undefined => {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'boolean') {
    throw new ValidationError(`${field} must be a boolean`);
  }
  return value;
};

const optionalInt = (value: unknown, field: string, min: number): number | undefined => {
  if (value === undefined || value === null) return undefined;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min) {
    throw new ValidationError(`${field} must be an integer >= ${min}`);
  }
  return n;
};

// The catalog model is two levels deep: groups (parentId null) and their
// categories. A parent must therefore be an existing, root-level category.
const assertValidParent = async (parentId: string, selfId?: string): Promise<void> => {
  if (selfId && parentId === selfId) {
    throw new ValidationError('A category cannot be its own parent');
  }
  const parent = await AppDataSource.getRepository(Category).findOne({
    where: { id: parentId },
  });
  if (!parent) {
    throw new ValidationError('parentId does not reference an existing category');
  }
  if (parent.parentId !== null) {
    throw new ValidationError('parentId must reference a root (group) category, not a sub-category');
  }
};

const generateUniqueSlug = async (base: string): Promise<string> => {
  const repository = AppDataSource.getRepository(Category);
  let slug = slugify(base, { lower: true, strict: true }).slice(0, MAX_NAME) || 'category';
  let candidate = slug;
  for (let counter = 2; ; counter += 1) {
    const owner = await repository
      .createQueryBuilder('category')
      .where('category.slug = :candidate', { candidate })
      .withDeleted()
      .getOne();
    if (!owner) return candidate;
    const suffix = `-${counter}`;
    candidate = `${slug.slice(0, MAX_NAME - suffix.length)}${suffix}`;
  }
};

export interface CreateCategoryInput {
  name: string;
  nameAr?: string;
  slug?: string;
  description?: string;
  descriptionAr?: string;
  parentId?: string | null;
  icon?: string;
  imageUrl?: string;
  bannerImageUrl?: string;
  color?: string;
  sortOrder?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  isVisibleOnHome?: boolean;
}

export type UpdateCategoryInput = Partial<CreateCategoryInput>;

export class AdminCategoryService {
  async createCategory(input: CreateCategoryInput): Promise<Category> {
    assertLocalCatalogAuthority();
    const name = assertNonEmptyString(input?.name, 'name');
    if (name.length > MAX_NAME) {
      throw new ValidationError(`name must be at most ${MAX_NAME} characters`);
    }
    const nameAr = optionalString(input?.nameAr, 'nameAr', MAX_NAME);
    const description = optionalString(input?.description, 'description', 10_000);
    const descriptionAr = optionalString(input?.descriptionAr, 'descriptionAr', 10_000);
    const icon = optionalString(input?.icon, 'icon', 50);
    const imageUrl = optionalString(input?.imageUrl, 'imageUrl', 2_048);
    const bannerImageUrl = optionalString(input?.bannerImageUrl, 'bannerImageUrl', 2_048);
    const color = optionalString(input?.color, 'color', 7);
    const sortOrder = optionalInt(input?.sortOrder, 'sortOrder', 0);
    const isActive = optionalBoolean(input?.isActive, 'isActive');
    const isFeatured = optionalBoolean(input?.isFeatured, 'isFeatured');
    const isVisibleOnHome = optionalBoolean(input?.isVisibleOnHome, 'isVisibleOnHome');

    const parentId = input?.parentId === null ? null : assertOptionalUuid(input?.parentId, 'parentId');
    if (parentId) {
      await assertValidParent(parentId);
    }

    const repository = AppDataSource.getRepository(Category);

    let slug: string;
    if (input?.slug !== undefined && input.slug !== null && input.slug !== '') {
      slug = assertNonEmptyString(input.slug, 'slug');
      if (slug.length > MAX_NAME) {
        throw new ValidationError(`slug must be at most ${MAX_NAME} characters`);
      }
      const owner = await repository
        .createQueryBuilder('category')
        .where('category.slug = :slug', { slug })
        .withDeleted()
        .getOne();
      if (owner) {
        throw new ConflictError(`A category with slug '${slug}' already exists`);
      }
    } else {
      slug = await generateUniqueSlug(name);
    }

    const saved = await repository.save(
      repository.create({
        // Explicit millisecond-precision timestamp: SQLite's datetime('now')
        // default is second-precision, which makes rapid creations tie and
        // defeats newest-first ordering.
        createdAt: new Date(),
        name,
        nameAr: nameAr ?? null,
        slug,
        description: description ?? null,
        descriptionAr: descriptionAr ?? null,
        parentId: parentId ?? null,
        icon: icon ?? null,
        imageUrl: imageUrl ?? null,
        bannerImageUrl: bannerImageUrl ?? null,
        color: color ?? null,
        sortOrder: sortOrder ?? 0,
        isActive: isActive ?? true,
        isFeatured: isFeatured ?? false,
        isVisibleOnHome: isVisibleOnHome ?? false,
      })
    );

    await this.invalidateCategoryCaches();
    return saved;
  }

  async updateCategory(id: string, input: UpdateCategoryInput): Promise<Category> {
    assertLocalCatalogAuthority();
    if (typeof id !== 'string' || !UUID_REGEX.test(id)) {
      throw new ValidationError('Category id must be a valid UUID');
    }

    const repository = AppDataSource.getRepository(Category);
    const category = await repository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundError('Category');
    }

    const name = input?.name === undefined ? undefined : assertNonEmptyString(input.name, 'name');
    if (name && name.length > MAX_NAME) {
      throw new ValidationError(`name must be at most ${MAX_NAME} characters`);
    }
    const nameAr = input?.nameAr === undefined ? undefined : optionalString(input.nameAr, 'nameAr', MAX_NAME);
    const description = input?.description === undefined ? undefined : optionalString(input.description, 'description', 10_000);
    const descriptionAr = input?.descriptionAr === undefined ? undefined : optionalString(input.descriptionAr, 'descriptionAr', 10_000);
    const icon = input?.icon === undefined ? undefined : optionalString(input.icon, 'icon', 50);
    const imageUrl = input?.imageUrl === undefined ? undefined : optionalString(input.imageUrl, 'imageUrl', 2_048);
    const bannerImageUrl = input?.bannerImageUrl === undefined ? undefined : optionalString(input.bannerImageUrl, 'bannerImageUrl', 2_048);
    const color = input?.color === undefined ? undefined : optionalString(input.color, 'color', 7);
    const sortOrder = input?.sortOrder === undefined ? undefined : optionalInt(input.sortOrder, 'sortOrder', 0);
    const isActive = input?.isActive === undefined ? undefined : optionalBoolean(input.isActive, 'isActive');
    const isFeatured = input?.isFeatured === undefined ? undefined : optionalBoolean(input.isFeatured, 'isFeatured');
    const isVisibleOnHome = input?.isVisibleOnHome === undefined ? undefined : optionalBoolean(input.isVisibleOnHome, 'isVisibleOnHome');

    if (input && 'parentId' in input) {
      const parentId = input.parentId === null ? null : assertOptionalUuid(input.parentId, 'parentId');
      if (parentId) {
        await assertValidParent(parentId, category.id);
      }
      category.parentId = parentId ?? null;
    }

    if (input?.slug !== undefined && input.slug !== category.slug) {
      const slug = assertNonEmptyString(input.slug, 'slug');
      if (slug.length > MAX_NAME) {
        throw new ValidationError(`slug must be at most ${MAX_NAME} characters`);
      }
      const owner = await repository
        .createQueryBuilder('category')
        .where('category.slug = :slug', { slug })
        .withDeleted()
        .getOne();
      if (owner && owner.id !== category.id) {
        throw new ConflictError(`A category with slug '${slug}' already exists`);
      }
      category.slug = slug;
    }

    if (name !== undefined) category.name = name;
    if (nameAr !== undefined) category.nameAr = nameAr ?? null;
    if (description !== undefined) category.description = description ?? null;
    if (descriptionAr !== undefined) category.descriptionAr = descriptionAr ?? null;
    if (icon !== undefined) category.icon = icon ?? null;
    if (imageUrl !== undefined) category.imageUrl = imageUrl ?? null;
    if (bannerImageUrl !== undefined) category.bannerImageUrl = bannerImageUrl ?? null;
    if (color !== undefined) category.color = color ?? null;
    if (sortOrder !== undefined) category.sortOrder = sortOrder;
    if (isActive !== undefined) category.isActive = isActive;
    if (isFeatured !== undefined) category.isFeatured = isFeatured;
    if (isVisibleOnHome !== undefined) category.isVisibleOnHome = isVisibleOnHome;

    const saved = await repository.save(category);
    await this.invalidateCategoryCaches();
    return saved;
  }

  private async invalidateCategoryCaches(): Promise<void> {
    // Safe to call when Redis is down (skeyCache swallows errors internally).
    await invalidatePattern('categories:*');
    await invalidatePattern('category-slug:*');
    await invalidatePattern('category-id:*');
    await invalidatePattern('product-categories:*');
    await invalidatePattern('category-count*');
  }
}

export const adminCategoryService = new AdminCategoryService();
