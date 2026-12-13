import { Request, Response, NextFunction } from 'express';
import { centralSyncService } from '../services/business/centralSyncService';
import { normalizeCentralIdentifier } from '../services/business/categoryIdentityResolver';
import { ValidationError } from '../utils/errors';

const SYNCABLE = new Set(['category', 'product', 'brand']);

const syncOne = async (entity: string, record: Record<string, unknown>) => {
  switch (entity) {
    case 'category':
      return centralSyncService.upsertCategory(record);
    case 'product':
      return centralSyncService.upsertProduct(record);
    case 'brand':
      return centralSyncService.upsertBrand(record);
    default:
      throw new ValidationError(`entity must be one of: ${[...SYNCABLE].join(', ')}`);
  }
};

const safeCentralKey = (record: Record<string, unknown>): string | undefined => {
  try {
    return normalizeCentralIdentifier(record.externalId ?? record.id, 'central id');
  } catch {
    return undefined; // invalid records are reported individually during execution
  }
};

const parentKeyOf = (record: Record<string, unknown>): string | undefined => {
  const raw = record.parentExternalId ?? record.parent_id;
  if (raw === undefined || raw === null || raw === '') return undefined;
  if (typeof raw === 'number' && Number.isFinite(raw)) return String(raw);
  if (typeof raw === 'string' && raw.trim() !== '') return raw.trim();
  return undefined;
};

/**
 * Topological ordering for category batches: every synced parent is processed
 * before its children — including when a child arrives before its parent in
 * the same payload. Cycle-safe: nodes in a cycle are left in deterministic
 * original order and rejected individually by the hierarchy cycle guard.
 */
const orderCategoriesParentFirst = (
  records: Record<string, unknown>[]
): Array<{ record: Record<string, unknown>; originalIndex: number }> => {
  const items = records.map((record, originalIndex) => ({
    record,
    originalIndex,
    key: safeCentralKey(record),
    parentKey: parentKeyOf(record),
  }));
  const byKey = new Map<string, number>();
  items.forEach((it, i) => {
    if (it.key && !byKey.has(it.key)) byKey.set(it.key, i);
  });

  const state = new Array<number>(items.length).fill(0);
  const ordered: typeof items = [];
  const visit = (i: number): void => {
    if (state[i] === 2) return;
    if (state[i] === 1) return;
    state[i] = 1;
    const pk = items[i].parentKey;
    if (pk && byKey.has(pk)) visit(byKey.get(pk)!);
    state[i] = 2;
    ordered.push(items[i]);
  };
  items.forEach((_, i) => visit(i));
  const seen = new Set(ordered.map((o) => o.originalIndex));
  items.forEach((it) => {
    if (!seen.has(it.originalIndex)) ordered.push(it);
  });
  return ordered;
};

/**
 * POST /api/v1/admin/sync/upsert
 * Body: { entity: 'category'|'product'|'brand', records: [ ... ] }
 *       (a single `record` object is also accepted for convenience)
 * Every record may carry its central id as `id` or `externalId` — preserved
 * verbatim. Re-sending the same records updates the same rows (idempotent).
 *
 * Per-record isolation: each record is committed or rejected independently;
 * results are returned in the ORIGINAL input order. HTTP 200 when every
 * record succeeds; HTTP 207 with success:false and failed>0 on partial failure.
 */
export const upsertCentralRecords = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const entity = String((req.body ?? {}).entity ?? '');
    if (!SYNCABLE.has(entity)) {
      throw new ValidationError(`entity must be one of: ${[...SYNCABLE].join(', ')}`);
    }

    const body = req.body ?? {};
    const rawRecords: unknown[] = Array.isArray(body.records)
      ? body.records
      : body.record
        ? [body.record]
        : [];

    if (rawRecords.length === 0) {
      throw new ValidationError('records (non-empty array) or record (object) is required');
    }
    if (rawRecords.length > 500) {
      throw new ValidationError('at most 500 records per sync request');
    }

    const indexed = rawRecords.map((record, originalIndex) => ({ record, originalIndex }));
    const workList =
      entity === 'category'
        ? orderCategoriesParentFirst(
            indexed.map(({ record }) => record as Record<string, unknown>)
          ).map(({ record, originalIndex }) => ({ record, originalIndex }))
        : indexed;

    const results: Array<{
      index: number;
      status: 'ok' | 'failed';
      action?: string;
      id?: string;
      externalId?: string | null;
      error?: { code: string; message: string };
    }> = [];

    for (const { record, originalIndex } of workList) {
      if (typeof record !== 'object' || record === null || Array.isArray(record)) {
        results.push({
          index: originalIndex,
          status: 'failed',
          error: { code: 'VALIDATION_ERROR', message: `records[${originalIndex}] must be an object` },
        });
        continue;
      }
      try {
        // eslint-disable-next-line no-await-in-loop
        const result = await syncOne(entity, record as Record<string, unknown>);
        const row = (result as any).category ?? (result as any).product ?? (result as any).brand;
        results.push({
          index: originalIndex,
          status: 'ok',
          action: (result as any).action,
          id: row.id,
          externalId: row.externalId ?? null,
        });
      } catch (error: any) {
        results.push({
          index: originalIndex,
          status: 'failed',
          error: { code: error?.code ?? 'INTERNAL_ERROR', message: error?.message ?? 'Sync failed' },
        });
      }
    }

    results.sort((a, b) => a.index - b.index);
    const created = results.filter((r) => r.status === 'ok' && r.action === 'created').length;
    const updated = results.filter((r) => r.status === 'ok' && r.action === 'updated').length;
    const failed = results.length - created - updated;
    res.status(failed > 0 ? 207 : 200).json({
      success: failed === 0,
      data: { entity, total: results.length, created, updated, failed, results },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/admin/sync/lookup?entity=product&externalId=ERP-1001
 * Verifies a synced record is retrievable by its central id.
 */
export const lookupCentralRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const entity = String(req.query.entity ?? '');
    const externalId = String(req.query.externalId ?? '');
    const record = await centralSyncService.lookup(entity, externalId);
    if (!record) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'No synced record carries this central id' } });
      return;
    }
    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};
