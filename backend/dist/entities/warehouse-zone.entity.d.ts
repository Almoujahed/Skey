import { Warehouse } from './warehouse.entity';
import { WarehouseLocation } from './warehouse-location.entity';
export declare class WarehouseZone {
    id: string;
    warehouse: Warehouse;
    warehouseId: string;
    code: string;
    name: string;
    zoneType: string;
    temperatureMin: number;
    temperatureMax: number;
    humidityMin: number;
    humidityMax: number;
    isActive: boolean;
    createdAt: Date;
    locations: WarehouseLocation[];
}
