import type { SkeyRepository } from './SkeyRepository';
import type { ISkeyCategoryRepository } from './ISkeyRepository';
import type { SkeyCategory } from '../../types/skey';

/**
 * Pure delegator for category operations.
 *
 * All SQL lives in SkeyRepository; this class only forwards calls so the
 * repository interface contract can still be used by callers if needed.
 */
export class SkeyCategoryRepository implements ISkeyCategoryRepository {
  constructor(private readonly repository: SkeyRepository) {}

  async findAll(activeOnly = false): Promise<SkeyCategory[]> {
    return this.repository.getCategories(activeOnly);
  }

  async findBySlug(slug: string): Promise<SkeyCategory | null> {
    return this.repository.getCategoryBySlug(slug);
  }

  async findById(id: string): Promise<SkeyCategory | null> {
    return this.repository.getCategoryById(id);
  }
}
