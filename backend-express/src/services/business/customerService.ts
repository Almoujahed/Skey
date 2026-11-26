import { skeyDataService } from '../skeyDataService';
import type { SkeyCustomer } from '../../types/skey';

/**
 * Customer business service.
 *
 * Handles customer master data reads by delegating to the Skey data gateway.
 * Customers are read-only from the Skey Store local database.
 */
export class CustomerService {
  async getCustomers(): Promise<SkeyCustomer[]> {
    return skeyDataService.getCustomers();
  }

  async getCustomer(id: string): Promise<SkeyCustomer | null> {
    return skeyDataService.getCustomer(id);
  }

  async getCustomerCount(): Promise<number> {
    return skeyDataService.getCustomerCount();
  }
}

export const customerService = new CustomerService();
