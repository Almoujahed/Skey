import { User } from './user.entity';
export declare class DeliveryDriver {
    id: string;
    user: User;
    userId: string;
    driverCode: string;
    vehicleType: string;
    vehicleNumber: string;
    licenseNumber: string;
    licenseExpiry: Date;
    isActive: boolean;
    isAvailable: boolean;
    latitude: number;
    longitude: number;
    lastLocationUpdatedAt: Date;
    rating: number;
    totalDeliveries: number;
    totalEarnings: number;
    createdAt: Date;
    updatedAt: Date;
}
