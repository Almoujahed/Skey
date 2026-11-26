import { WarehouseZone } from './warehouse-zone.entity';
export declare class WarehouseLocation {
    id: string;
    zone: WarehouseZone;
    zoneId: string;
    code: string;
    aisle: string;
    rack: string;
    shelf: string;
    bin: string;
    barcode: string;
    capacity: number;
    isActive: boolean;
    createdAt: Date;
}
