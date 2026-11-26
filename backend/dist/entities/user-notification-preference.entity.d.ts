import { User } from './user.entity';
export declare class UserNotificationPreference {
    id: string;
    user: User;
    userId: string;
    pushEnabled: boolean;
    emailEnabled: boolean;
    smsEnabled: boolean;
    marketingEnabled: boolean;
    orderUpdatesPush: boolean;
    orderUpdatesEmail: boolean;
    orderUpdatesSms: boolean;
    promotionsPush: boolean;
    promotionsEmail: boolean;
    promotionsSms: boolean;
    createdAt: Date;
    updatedAt: Date;
}
