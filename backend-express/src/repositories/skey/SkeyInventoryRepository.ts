import type { SkeyRepository } from './SkeyRepository';
import type { ISkeyInventoryRepository } from './ISkeyRepository';
import type { SkeyInventoryItem } from '../../types/skey';

/**
 * Pure delegator for inventory operations.
 *
 * All SQL lives in SkeyRepository; this class only forwards calls so the
 * repository interface contract can still be used by callers if needed.
 */
export class SkeyInventoryRepository implements ISkeyInventoryRepository {
  constructor(private readonly repository: SkeyRepository) {}

  async findAll(): Promise<SkeyInventoryItem[]> {
    return this.repository.getInventory();
  }

  async findByProductId(productId: string): Promise<SkeyInventoryItem[]> {
    return this.repository.getInventoryByProductId(productId);
  }
}
