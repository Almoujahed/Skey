import { Request, Response, NextFunction } from 'express';
import { centralSyncService } from '../services/business/centralSyncService';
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

/**
 * POST /api/v1/admin/sync/upsert
 * Body: { entity: 'category'|'product'|'brand', records: [ ... ] }
 *       (a single `record` object is also accepted for convenience)
 * Every record may carry its central id as `id` or `externalId` — preserved
 * verbatim. Re-sending the same records updates the same rows (idempotent).
 */
export const upsertCentralRecords = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const entity = String((req.body ?? {}).entity ?? '');
    if (!SYNCABLE.has(entity)) {
      throw new ValidationError(`entity must be one of: ${[...SYNCABLE].join(', ')}`);
    }

    const body = req.body ?? {};
    const records: unknown[] = Array.isArray(body.records)
      ? body.records
      : body.record
        ? [body.record]
        : [];

    if (records.length === 0) {
      throw new ValidationError('records (non-empty array) or record (object) is required');
    }
    if (records.length > 500) {
      throw new ValidationError('at most 500 records per sync request');
    }

    const results: Array<{ index: number; action: string; id: string; externalId: string | null }> = [];
    for (let index = 0; index < records.length; index += 1) {
      const record = records[index];
      if (typeof record !== 'object' || record === null || Array.isArray(record)) {
        throw new ValidationError(`records[${index}] must be an object`);
      }
      // eslint-disable-next-line no-await-in-loop
      const result = await syncOne(entity, record as Record<string, unknown>);
      const row = (result as any).category ?? (result as any).product ?? (result as any).brand;
      results.push({ index, action: (result as any).action, id: row.id, externalId: row.externalId ?? null });
    }

    const created = results.filter((r) => r.action === 'created').length;
    res.status(200).json({
      success: true,
      data: { entity, total: results.length, created, updated: results.length - created, results },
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
