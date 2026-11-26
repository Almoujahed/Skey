import { WarehouseService } from './warehouse.service';
export declare class WarehouseController {
    private warehouseService;
    constructor(warehouseService: WarehouseService);
    findAll(): Promise<import("../entities/warehouse.entity").Warehouse[]>;
    getStats(): Promise<{
        totalProducts: number;
        lowStock: number;
        outOfStock: number;
        totalValue: any;
    }>;
    findById(id: string): Promise<import("../entities/warehouse.entity").Warehouse>;
    create(data: any): Promise<import("../entities/warehouse.entity").Warehouse>;
    update(id: string, data: any): Promise<import("../entities/warehouse.entity").Warehouse>;
    getInventory(warehouseId?: string): Promise<import("../entities/product-inventory.entity").ProductInventory[]>;
    updateInventory(productId: string, warehouseId: string, quantity: number): Promise<import("../entities/product-inventory.entity").ProductInventory>;
    getLowStock(): Promise<import("../entities/product-inventory.entity").ProductInventory[]>;
}
