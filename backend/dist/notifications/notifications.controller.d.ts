import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private notificationsService;
    constructor(notificationsService: NotificationsService);
    getNotifications(req: any): Promise<import("../entities/notification.entity").Notification[]>;
    getUnreadCount(req: any): Promise<{
        count: number;
    }>;
    markAsRead(id: string): Promise<import("../entities/notification.entity").Notification>;
    getPreferences(req: any): Promise<import("../entities/user-notification-preference.entity").UserNotificationPreference>;
    updatePreferences(req: any, preferences: any): Promise<import("../entities/user-notification-preference.entity").UserNotificationPreference>;
    sendNotification(body: {
        userIds: string[];
        type: string;
        title: string;
        body: string;
    }): Promise<import("../entities/notification.entity").Notification[]>;
    getStats(): Promise<{
        totalSent: number;
        totalRead: number;
        readRate: number;
        todaySent: number;
    }>;
}
