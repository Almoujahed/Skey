import { Order } from './order.entity';
import { DeliveryDriver } from './delivery-driver.entity';
export declare class DeliveryTracking {
    id: string;
    order: Order;
    orderId: string;
    driver: DeliveryDriver;
    driverId: string;
    status: string;
    latitude: number;
    longitude: number;
    accuracyMeters: number;
    speedKmh: number;
    batteryLevel: number;
    notes: string;
    createdAt: Date;
}
