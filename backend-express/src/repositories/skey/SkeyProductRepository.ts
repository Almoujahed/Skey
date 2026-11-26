import type { SkeyRepository } from './SkeyRepository';
import type { ISkeyProductRepository } from './ISkeyRepository';
import type { SkeyProduct, SkeyProductFilter } from '../../types/skey';

/**
 * Pure delegator for product operations.
 *
 * All SQL lives in SkeyRepository; this class only forwards calls so the
 * repository interface contract can still be used by callers if needed.
 */
export class SkeyProductRepository implements ISkeyProductRepository {
  constructor(private readonly repository: SkeyRepository) {}

  async findAll(filter: SkeyProductFilter): Promise<{ items: SkeyProduct[]; total: number }> {
    return this.repository.getProducts(filter);
  }

  async findBySlug(slug: string): Promise<SkeyProduct | null> {
    return this.repository.getProductBySlug(slug);
  }

  async findById(id: string): Promise<SkeyProduct | null> {
    return this.repository.getProductById(id);
  }
}
