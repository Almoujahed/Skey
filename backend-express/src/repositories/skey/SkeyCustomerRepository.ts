import type { SkeyRepository } from './SkeyRepository';
import type { ISkeyCustomerRepository } from './ISkeyRepository';
import type { SkeyCustomer } from '../../types/skey';

/**
 * Pure delegator for customer operations.
 *
 * All SQL lives in SkeyRepository; this class only forwards calls so the
 * repository interface contract can still be used by callers if needed.
 */
export class SkeyCustomerRepository implements ISkeyCustomerRepository {
  constructor(private readonly repository: SkeyRepository) {}

  async findAll(): Promise<SkeyCustomer[]> {
    return this.repository.getCustomers();
  }

  async findById(id: string): Promise<SkeyCustomer | null> {
    return this.repository.getCustomerById(id);
  }

  async createCustomer(data: Partial<SkeyCustomer>): Promise<SkeyCustomer> {
    return this.repository.createCustomer(data);
  }
}
