import { skeyDataService } from '../skeyDataService';
import { NotFoundError, ValidationError } from '../../utils/errors';
import { isValidUUID } from '../../utils/helpers';
import {
  DEMO_DATA_NOTICE,
  DEMO_WAREHOUSES,
  findDemoWarehouse,
  getDemoWarehouseStock,
  isDemoDataEnabled,
} from '../../data/demoCatalog';
import type { SkeyInventoryItem, SkeyWarehouse } from '../../types/skey';

const WAREHOUSE_UNAVAILABLE_REASON = 'Warehouse mapping is not configured.';

interface WarehousesResult {
  available: boolean;
  demo: boolean;
  multiWarehouse: boolean;
  warehouses: SkeyWarehouse[];
  reason: string;
}

interface WarehouseResult {
  available: boolean;
  demo: boolean;
  warehouse: SkeyWarehouse | null;
  reason: string;
}

interface WarehouseStockResult {
  available: boolean;
  demo: boolean;
  warehouseId: string;
  items: SkeyInventoryItem[];
  reason: string;
}

/**
 * Warehouse business service.
 *
 * Warehouses live exclusively in the Skey ERP. Until the real Skey schema
 * mapping is configured, reads return an explicit `available: false`
 * result. When SKEY_DEMO_DATA=true, clearly marked demo records are served
 * for consultant testing — they are NOT real Skey data and `available`
 * remains false. Local stock stays single-location on Product.stockQuantity
 * and is never modified here.
 */
export class WarehouseService {
  async getWarehouses(): Promise<WarehousesResult> {
    if (!skeyDataService.isWarehouseMappingAvailable()) {
      if (isDemoDataEnabled()) {
        return {
          available: false,
          demo: true,
          multiWarehouse: true,
          warehouses: DEMO_WAREHOUSES,
          reason: DEMO_DATA_NOTICE,
        };
      }
      return {
        available: false,
        demo: false,
        multiWarehouse: false,
        warehouses: [],
        reason: WAREHOUSE_UNAVAILABLE_REASON,
      };
    }
    const warehouses = await skeyDataService.getWarehouses();
    return { available: true, demo: false, multiWarehouse: true, warehouses, reason: '' };
  }

  async getWarehouseById(id: string): Promise<WarehouseResult> {
    if (!isValidUUID(id)) {
      throw new ValidationError('Warehouse id must be a valid UUID');
    }
    if (!skeyDataService.isWarehouseMappingAvailable()) {
      if (isDemoDataEnabled()) {
        const warehouse = findDemoWarehouse(id);
        if (!warehouse) {
          throw new NotFoundError('Warehouse');
        }
        return { available: false, demo: true, warehouse, reason: DEMO_DATA_NOTICE };
      }
      return { available: false, demo: false, warehouse: null, reason: WAREHOUSE_UNAVAILABLE_REASON };
    }
    const warehouse = await skeyDataService.getWarehouseById(id);
    if (!warehouse) {
      throw new NotFoundError('Warehouse');
    }
    return { available: true, demo: false, warehouse, reason: '' };
  }

  async getWarehouseStock(id: string): Promise<WarehouseStockResult> {
    if (!isValidUUID(id)) {
      throw new ValidationError('Warehouse id must be a valid UUID');
    }
    if (!skeyDataService.isWarehouseMappingAvailable()) {
      if (isDemoDataEnabled()) {
        if (!findDemoWarehouse(id)) {
          throw new NotFoundError('Warehouse');
        }
        return {
          available: false,
          demo: true,
          warehouseId: id,
          items: getDemoWarehouseStock(id),
          reason: DEMO_DATA_NOTICE,
        };
      }
      return { available: false, demo: false, warehouseId: id, items: [], reason: WAREHOUSE_UNAVAILABLE_REASON };
    }
    const items = await skeyDataService.getWarehouseStock(id);
    return { available: true, demo: false, warehouseId: id, items, reason: '' };
  }
}

export const warehouseService = new WarehouseService();
