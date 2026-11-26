import { ProductInventory } from './product-inventory.entity';
import { WarehouseZone } from './warehouse-zone.entity';
export declare class Warehouse {
    id: string;
    code: string;
    name: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    latitude: number;
    longitude: number;
    phone: string;
    email: string;
    capacitySqm: number;
    isActive: boolean;
    operatingHours: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
    inventory: ProductInventory[];
    zones: WarehouseZone[];
}
