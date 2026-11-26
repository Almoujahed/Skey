import { User } from './user.entity';
export declare class UserAddress {
    id: string;
    user: User;
    userId: string;
    addressType: string;
    label: string;
    streetAddress: string;
    buildingNumber: string;
    apartmentNumber: string;
    floorNumber: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    latitude: number;
    longitude: number;
    isDefault: boolean;
    deliveryInstructions: string;
    createdAt: Date;
    updatedAt: Date;
}
