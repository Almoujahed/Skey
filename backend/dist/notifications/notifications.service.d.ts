import { Repository } from 'typeorm';
import { Notification } from '../entities/notification.entity';
import { NotificationTemplate } from '../entities/notification-template.entity';
import { UserNotificationPreference } from '../entities/user-notification-preference.entity';
export declare class NotificationsService {
    private notificationRepository;
    private templateRepository;
    private preferenceRepository;
    constructor(notificationRepository: Repository<Notification>, templateRepository: Repository<NotificationTemplate>, preferenceRepository: Repository<UserNotificationPreference>);
    sendNotification(userId: string, type: string, title: string, body: string, data?: any, channel?: string): Promise<Notification>;
    getUserNotifications(userId: string): Promise<Notification[]>;
    markAsRead(notificationId: string): Promise<Notification>;
    getUnreadCount(userId: string): Promise<number>;
    getPreferences(userId: string): Promise<UserNotificationPreference>;
    updatePreferences(userId: string, preferences: Partial<UserNotificationPreference>): Promise<UserNotificationPreference>;
    sendBulkNotification(userIds: string[], type: string, title: string, body: string): Promise<Notification[]>;
    getNotificationStats(): Promise<{
        totalSent: number;
        totalRead: number;
        readRate: number;
        todaySent: number;
    }>;
}
