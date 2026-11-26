import { DeliveryService } from './delivery.service';
export declare class DeliveryController {
    private deliveryService;
    constructor(deliveryService: DeliveryService);
    findAllDrivers(): Promise<import("../entities/delivery-driver.entity").DeliveryDriver[]>;
    findAvailableDrivers(): Promise<import("../entities/delivery-driver.entity").DeliveryDriver[]>;
    findDriverById(id: string): Promise<import("../entities/delivery-driver.entity").DeliveryDriver>;
    updateLocation(id: string, body: {
        latitude: number;
        longitude: number;
    }): Promise<import("../entities/delivery-driver.entity").DeliveryDriver>;
    assignDriver(orderId: string, driverId: string): Promise<import("../entities/order.entity").Order>;
    getDriverOrders(driverId: string): Promise<import("../entities/order.entity").Order[]>;
    getStats(): Promise<{
        totalDrivers: number;
        availableDrivers: number;
        activeDeliveries: number;
        completedToday: number;
    }>;
}
