import { TrackingService } from './tracking.service';
export declare class TrackingController {
    private trackingService;
    constructor(trackingService: TrackingService);
    getOrderTracking(orderId: string): Promise<any>;
    getTrackingHistory(orderId: string): Promise<import("../entities/delivery-tracking.entity").DeliveryTracking[]>;
    getStatusHistory(orderId: string): Promise<import("../entities/order-status-history.entity").OrderStatusHistory[]>;
    updateDriverLocation(driverId: string, body: {
        orderId: string;
        latitude: number;
        longitude: number;
        speedKmh?: number;
        batteryLevel?: number;
    }): Promise<import("../entities/delivery-tracking.entity").DeliveryTracking>;
    updateOrderStatus(req: any, orderId: string, body: {
        status: string;
        notes?: string;
    }): Promise<any>;
    simulateMovement(orderId: string, body: {
        driverId: string;
        steps?: number;
    }): Promise<import("../entities/delivery-tracking.entity").DeliveryTracking[]>;
    getDriverLocation(orderId: string): Promise<{
        message: string;
        latitude?: undefined;
        longitude?: undefined;
        speedKmh?: undefined;
        batteryLevel?: undefined;
        status?: undefined;
        updatedAt?: undefined;
    } | {
        latitude: number;
        longitude: number;
        speedKmh: number;
        batteryLevel: number;
        status: string;
        updatedAt: Date;
        message?: undefined;
    }>;
}
