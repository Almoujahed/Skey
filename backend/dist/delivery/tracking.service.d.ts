import { Repository } from 'typeorm';
import { DeliveryTracking } from '../entities/delivery-tracking.entity';
import { OrderStatusHistory } from '../entities/order-status-history.entity';
import { Order } from '../entities/order.entity';
import { DeliveryDriver } from '../entities/delivery-driver.entity';
export declare class TrackingService {
    private trackingRepository;
    private statusHistoryRepository;
    private orderRepository;
    private driverRepository;
    constructor(trackingRepository: Repository<DeliveryTracking>, statusHistoryRepository: Repository<OrderStatusHistory>, orderRepository: Repository<Order>, driverRepository: Repository<DeliveryDriver>);
    logStatusChange(orderId: string, newStatus: string, previousStatus?: string, changedBy?: string, notes?: string): Promise<OrderStatusHistory>;
    getOrderStatusHistory(orderId: string): Promise<OrderStatusHistory[]>;
    createTrackingEntry(orderId: string, data: Partial<DeliveryTracking>): Promise<DeliveryTracking>;
    getLatestTracking(orderId: string): Promise<DeliveryTracking | null>;
    getTrackingHistory(orderId: string): Promise<DeliveryTracking[]>;
    getOrderTrackingData(orderId: string): Promise<any>;
    updateDriverLocation(driverId: string, orderId: string, latitude: number, longitude: number, speedKmh?: number, batteryLevel?: number): Promise<DeliveryTracking>;
    updateOrderStatus(orderId: string, newStatus: string, changedBy?: string, notes?: string): Promise<any>;
    simulateDriverMovement(orderId: string, driverId: string, steps?: number): Promise<DeliveryTracking[]>;
    private calculateDistance;
}
