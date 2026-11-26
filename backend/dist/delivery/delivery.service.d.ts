import { Repository } from 'typeorm';
import { DeliveryDriver } from '../entities/delivery-driver.entity';
import { Order } from '../entities/order.entity';
export declare class DeliveryService {
    private driverRepository;
    private orderRepository;
    constructor(driverRepository: Repository<DeliveryDriver>, orderRepository: Repository<Order>);
    findAllDrivers(): Promise<DeliveryDriver[]>;
    findAvailableDrivers(): Promise<DeliveryDriver[]>;
    findDriverById(id: string): Promise<DeliveryDriver | null>;
    updateDriverLocation(id: string, latitude: number, longitude: number): Promise<DeliveryDriver>;
    assignDriver(orderId: string, driverId: string): Promise<Order>;
    getDriverOrders(driverId: string): Promise<Order[]>;
    getDeliveryStats(): Promise<{
        totalDrivers: number;
        availableDrivers: number;
        activeDeliveries: number;
        completedToday: number;
    }>;
}
