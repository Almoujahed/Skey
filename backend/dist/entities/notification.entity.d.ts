import { User } from './user.entity';
import { NotificationTemplate } from './notification-template.entity';
export declare class Notification {
    id: string;
    user: User;
    userId: string;
    template: NotificationTemplate;
    templateId: string;
    type: string;
    title: string;
    body: string;
    data: Record<string, any>;
    channel: string;
    status: string;
    sentAt: Date;
    deliveredAt: Date;
    readAt: Date;
    errorMessage: string;
    createdAt: Date;
}
