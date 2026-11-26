import { Repository } from 'typeorm';
import { Warehouse } from '../entities/warehouse.entity';
import { WarehouseZone } from '../entities/warehouse-zone.entity';
import { WarehouseLocation } from '../entities/warehouse-location.entity';
import { ProductInventory } from '../entities/product-inventory.entity';
export declare class WarehouseService {
    private warehouseRepository;
    private zoneRepository;
    private locationRepository;
    private inventoryRepository;
    constructor(warehouseRepository: Repository<Warehouse>, zoneRepository: Repository<WarehouseZone>, locationRepository: Repository<WarehouseLocation>, inventoryRepository: Repository<ProductInventory>);
    findAllWarehouses(): Promise<Warehouse[]>;
    findWarehouseById(id: string): Promise<Warehouse>;
    createWarehouse(data: Partial<Warehouse>): Promise<Warehouse>;
    updateWarehouse(id: string, data: Partial<Warehouse>): Promise<Warehouse>;
    getInventory(warehouseId?: string): Promise<ProductInventory[]>;
    updateInventory(productId: string, warehouseId: string, quantity: number): Promise<ProductInventory>;
    getLowStock(): Promise<ProductInventory[]>;
    getInventoryStats(): Promise<{
        totalProducts: number;
        lowStock: number;
        outOfStock: number;
        totalValue: any;
    }>;
}
