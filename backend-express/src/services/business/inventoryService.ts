import { skeyDataService } from '../skeyDataService';
import type { SkeyInventoryItem } from '../../types/skey';

/**
 * Inventory business service.
 *
 * Handles inventory reads by delegating to the Skey data gateway.
 * Inventory is read-only from the Skey Store local database.
 */
export class InventoryService {
  async getInventory(): Promise<SkeyInventoryItem[]> {
    return skeyDataService.getInventory();
  }

  async getAvailableStock(productId: string): Promise<number> {
    return skeyDataService.getAvailableStock(productId);
  }
}

export const inventoryService = new InventoryService();
