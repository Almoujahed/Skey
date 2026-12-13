import { EntityManager } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { Category } from '../../models/Category';
import { ValidationError, CategoryMappingNotFoundError } from '../../utils/errors';

/**
 * Single source of truth for category identity resolution across every
 * product/category write path (admin create/update + central sync upsert).
 *
 * Invariants:
 * - Internal Store UUID primary keys are never replaced or generated.
 * - ERP external ids stay strings (including leading zeros like "007");
 *   finite integer numbers are stringified, never UUID-coerced.
 * - Non-UUID `category_id` / `categoryExternalId` resolve via external_id.
 * - `categorySlug` is an explicit alternative.
 * - Unknown → 422 CATEGORY_MAPPING_NOT_FOUND; inactive → 400.
 * - Multiple provided identifiers pointing at different categories → 400.
 * - No default/substitute category is ever assigned.
 */

export const CATEGORY_UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const present = (v: unknown): boolean => v !== undefined && v !== null && v !== '';

export const normalizeCentralIdentifier = (raw: unknown, label = 'central id'): string | undefined => {
  if (!present(raw)) return undefined;
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || !Number.isInteger(raw)) {
      throw new ValidationError(`${label} must be a string or an integer number`);
    }
    return String(raw);
  }
  if (typeof raw !== 'string') {
    throw new ValidationError(`${label} must be a string or number`);
  }
  const value = raw.trim();
  if (value === '') return undefined;
  if (value.length > 100) throw new ValidationError(`${label} must be at most 100 characters`);
  return value;
};

export interface CategoryIdentityInput {
  categoryId?: unknown;
  categorySlug?: unknown;
  categoryExternalId?: unknown;
  category?: unknown;
  category_id?: unknown;
  category_slug?: unknown;
  category_external_id?: unknown;
  groupCode?: unknown;
  group_code?: unknown;
  shopGroupCode?: unknown;
  shop_group_code?: unknown;
}

export interface GroupCodeBinding {
  categoryId?: string;
  externalId?: string;
}

/**
 * Phase 3C — Stable Group Code bindings (Alias-First).
 *
 * Cross-environment map: ONLY external_id targets are allowed here so NO
 * development SQLite UUID ever leaks into production configuration.
 */
export const PRODUCTION_GROUP_CODE_BINDINGS: Record<string, GroupCodeBinding> = {
  'GRP-LIVE_CENTRAL_CATEGORY': { externalId: 'ERP-CAT-100456' },
};

/**
 * Development SQLite map — pins the existing local category UUIDs so their
 * GRP- codes survive slug edits in dev. Used ONLY when DB_TYPE === 'sqlite'.
 * Production uses external_id bindings (above) or GROUP_CODE_BINDINGS_JSON.
 */
export const DEVELOPMENT_GROUP_CODE_BINDINGS: Record<string, GroupCodeBinding> = {
  'GRP-GROCERIES': { categoryId: '23cb16ed-28b4-474a-a475-5dfa400ce23e' },
  'GRP-FRUITS': { categoryId: 'ae75cc22-3b0a-4f1b-afc1-b41b68df25e2' },
  'GRP-VEGETABLES': { categoryId: '550aa419-01f5-48d7-b318-5ac7f20d9f76' },
  'GRP-DAIRY': { categoryId: 'eb0bbce0-832c-49f5-9505-be3e20785d35' },
  'GRP-BAKERY': { categoryId: '0b2a3312-57ba-4c00-a000-cd1b229c42dd' },
  'GRP-MEAT': { categoryId: '583901ba-f914-440d-81b2-62a66fc66876' },
  'GRP-FROZEN': { categoryId: '24a34a03-7642-4e8b-b837-871877bce8f7' },
  'GRP-BEVERAGES': { categoryId: '531a4c17-5d59-4db8-8ad6-7290518a6ac1' },
  'GRP-PERSONAL_CARE': { categoryId: '2c6b69b7-feed-4f5f-a451-31e9210dcc7f' },
  'GRP-CLEANING': { categoryId: 'd2117f13-6429-4e77-8a45-6b477dfe2ad0' },
  'GRP-SNACKS': { categoryId: 'f04557e4-85ed-44dd-a2c7-3a34bcd994fd' },
  'GRP-PHARMACY': { categoryId: '89517af4-f4de-4bbe-9e12-9a3c060de37a' },
  'GRP-ELECTRONICS': { categoryId: '1f0b05b8-3a79-4db9-8cf3-941198d25c3f' },
};

const bindingTargetKey = (b: GroupCodeBinding): string => {
  if (b.categoryId && CATEGORY_UUID_RE.test(b.categoryId)) return `id:${b.categoryId}`;
  if (b.externalId && b.externalId.trim() !== '' && b.externalId.length <= 100) return `ext:${b.externalId.trim()}`;
  return '';
};

const parseEnvBindings = (): Record<string, GroupCodeBinding> => {
  const raw = process.env.GROUP_CODE_BINDINGS_JSON;
  if (!raw || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    throw new ValidationError('GROUP_CODE_BINDINGS_JSON must be a valid JSON object');
  }
};

/**
 * Alias-First lookup: pinned bindings win over GRP-<SLUG> derivation, keeping
 * codes stable across slug edits. Duplicate codes with different targets are
 * rejected explicitly.
 */
export const getPinnedGroupCodeBinding = (code: string): GroupCodeBinding | undefined => {
  const normalized = code.trim().toUpperCase();
  const envBindings = parseEnvBindings();
  const envKey = Object.keys(envBindings).find((k) => k.toUpperCase() === normalized);
  const candidates = [
    PRODUCTION_GROUP_CODE_BINDINGS[normalized],
    process.env.DB_TYPE === 'sqlite' ? DEVELOPMENT_GROUP_CODE_BINDINGS[normalized] : undefined,
    envKey ? envBindings[envKey] : undefined,
  ].filter((b): b is GroupCodeBinding => Boolean(b));

  if (candidates.length === 0) return undefined;
  const keys = candidates.map(bindingTargetKey);
  if (keys.some((k) => k === '') || new Set(keys).size > 1) {
    throw new ValidationError(`Duplicate or conflicting group code binding for '${normalized}'`);
  }
  return candidates[0];
};

const toText = (v: unknown): unknown => (typeof v === 'number' && Number.isFinite(v) ? String(v) : v);

/**
 * Canonical Store group code — deterministically derived from the category's
 * slug when NOT pinned in the alias map (backwards compatible fallback).
 */
export const deriveGroupCode = (slug: string): string =>
  `GRP-${slug.trim().toUpperCase().replace(/-/g, '_')}`;

const groupCodeToSlug = (code: string): string | undefined => {
  const m = /^GRP-([A-Z0-9_]+)$/i.exec(code.trim());
  if (!m) return undefined;
  const slug = m[1].toLowerCase().replace(/_/g, '-');
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? slug : undefined;
};

export const extractCategoryReference = (input: CategoryIdentityInput): {
  rawId: unknown;
  rawSlug: unknown;
  rawExternal: unknown;
  rawGroupCode: unknown;
  anyPresent: boolean;
} => {
  const rawId = toText(input?.categoryId);
  let rawSlug = toText(input?.categorySlug ?? input?.category_slug);
  const rawExternal = toText(input?.categoryExternalId ?? input?.category_external_id);
  let rawGroupCode = toText(
    input?.groupCode ?? input?.group_code ?? input?.shopGroupCode ?? input?.shop_group_code
  );

  const snakeCatId = toText(input?.category_id);
  let resolvedId = rawId;
  let resolvedExternal = rawExternal;
  if (present(snakeCatId)) {
    if (typeof snakeCatId === 'string' && CATEGORY_UUID_RE.test(snakeCatId)) {
      if (!present(resolvedId)) resolvedId = snakeCatId;
    } else if (!present(resolvedExternal)) {
      resolvedExternal = snakeCatId;
    }
  }

  const rawCategory = (input as Record<string, unknown>)?.category;
  if (present(rawCategory)) {
    if (typeof rawCategory === 'string') {
      if (CATEGORY_UUID_RE.test(rawCategory)) resolvedId = present(resolvedId) ? resolvedId : rawCategory;
      else if (groupCodeToSlug(rawCategory)) rawGroupCode = present(rawGroupCode) ? rawGroupCode : rawCategory;
      else rawSlug = present(rawSlug) ? rawSlug : rawCategory;
    } else if (typeof rawCategory === 'object' && !Array.isArray(rawCategory)) {
      const c = rawCategory as Record<string, unknown>;
      const cId = toText(c.id);
      const cExt = toText(c.externalId ?? c.external_id ?? c.category_id);
      const cGroup = toText(c.groupCode ?? c.group_code);
      const cSlug = toText(c.slug);
      if (present(cId) && !present(resolvedId)) resolvedId = cId;
      if (present(cExt) && !present(resolvedExternal)) resolvedExternal = cExt;
      if (present(cGroup) && !present(rawGroupCode)) rawGroupCode = cGroup;
      if (present(cSlug) && !present(rawSlug)) rawSlug = cSlug;
    } else {
      throw new ValidationError('category must be a string or an object with id/externalId/slug');
    }
  }

  const anyPresent =
    present(resolvedId) || present(rawSlug) || present(resolvedExternal) || present(rawGroupCode);
  return { rawId: resolvedId, rawSlug, rawExternal: resolvedExternal, rawGroupCode, anyPresent };
};

export const assertCategoryReferenceFormats = (input: CategoryIdentityInput): void => {
  const { rawId, rawSlug, rawExternal, rawGroupCode } = extractCategoryReference(input);
  if (present(rawId) && (typeof rawId !== 'string' || !CATEGORY_UUID_RE.test(rawId))) {
    throw new ValidationError(
      'categoryId must be a valid UUID — use categorySlug or categoryExternalId for non-UUID identifiers'
    );
  }
  if (present(rawSlug) && (typeof rawSlug !== 'string' || rawSlug.trim() === '')) {
    throw new ValidationError('categorySlug must be a non-empty string');
  }
  if (present(rawExternal)) {
    if (typeof rawExternal !== 'string' || rawExternal.trim() === '') {
      throw new ValidationError('categoryExternalId must be a non-empty string');
    }
    if (rawExternal.length > 100) {
      throw new ValidationError('categoryExternalId must be a non-empty string of at most 100 characters');
    }
  }
  if (present(rawGroupCode)) {
    if (typeof rawGroupCode !== 'string' || rawGroupCode.trim() === '') {
      throw new ValidationError('groupCode must be a non-empty string');
    }
    if (rawGroupCode.length > 100) {
      throw new ValidationError('groupCode must be at most 100 characters');
    }
  }
};

export const resolveCategoryUuid = async (input: CategoryIdentityInput): Promise<string | undefined> => {
  const { rawId, rawSlug, rawExternal, rawGroupCode, anyPresent } = extractCategoryReference(input);
  if (!anyPresent) return undefined;

  assertCategoryReferenceFormats(input);

  const repository = AppDataSource.getRepository(Category);
  const resolved: string[] = [];
  const ensureActive = (category: Category, identifier: string, value: string) => {
    if (category.deletedAt) throw new CategoryMappingNotFoundError(identifier, value);
    if (!category.isActive) throw new ValidationError(`${identifier} '${value}' references an inactive category`);
    resolved.push(category.id);
  };

  if (present(rawId)) {
    const category = await repository.findOne({ where: { id: String(rawId) } });
    if (!category) throw new CategoryMappingNotFoundError('categoryId', String(rawId));
    ensureActive(category, 'categoryId', String(rawId));
  }
  if (present(rawSlug)) {
    const slug = String(rawSlug).trim().toLowerCase();
    const category = await repository.findOne({ where: { slug } });
    if (!category) throw new CategoryMappingNotFoundError('categorySlug', slug);
    ensureActive(category, 'categorySlug', slug);
  }
  if (present(rawExternal)) {
    const externalId = String(rawExternal).trim();
    const category = await repository.findOne({ where: { externalId } });
    if (!category) throw new CategoryMappingNotFoundError('categoryExternalId', externalId);
    ensureActive(category, 'categoryExternalId', externalId);
  }
  if (present(rawGroupCode)) {
    const code = String(rawGroupCode).trim();
    const binding = getPinnedGroupCodeBinding(code);
    if (binding) {
      const category = binding.categoryId
        ? await repository.findOne({ where: { id: binding.categoryId } })
        : await repository.findOne({ where: { externalId: binding.externalId! } });
      if (!category) throw new CategoryMappingNotFoundError('groupCode', code);
      ensureActive(category, 'groupCode', code);
    } else {
      const derivedSlug = groupCodeToSlug(code);
      const category = derivedSlug
        ? await repository.findOne({ where: { slug: derivedSlug } })
        : await repository.findOne({ where: { externalId: code } });
      if (!category) throw new CategoryMappingNotFoundError(derivedSlug ? 'categorySlug' : 'categoryExternalId', derivedSlug ?? code);
      ensureActive(category, derivedSlug ? 'categorySlug' : 'categoryExternalId', derivedSlug ?? code);
    }
  }

  const distinct = [...new Set(resolved)];
  if (distinct.length > 1) {
    throw new ValidationError(
      'Conflicting category identifiers: categoryId/categorySlug/categoryExternalId/groupCode/category point to different categories'
    );
  }
  return distinct[0];
};

/** Full ancestor walk (self + multi-level cycles + pre-existing loop safety). */
export const wouldCreateCategoryCycle = async (
  manager: EntityManager,
  selfId: string,
  newParentId: string
): Promise<boolean> => {
  const repository = manager.getRepository(Category);
  const seen = new Set<string>([selfId]);
  let cursor: string | null = newParentId;
  for (let depth = 0; cursor && depth < 1000; depth += 1) {
    if (seen.has(cursor)) return true;
    seen.add(cursor);
    const parent = await repository.findOne({ where: { id: cursor }, select: ['id', 'parentId'] });
    cursor = parent?.parentId ?? null;
  }
  return false;
};

/** Portable unique-violation detection (PostgreSQL 23505 / SQLite message). */
export const isUniqueViolation = (error: unknown): boolean => {
  const e = error as { code?: string; message?: string } | null;
  return !!e && (e.code === '23505' || /UNIQUE constraint failed/i.test(String(e.message ?? '')));
};
