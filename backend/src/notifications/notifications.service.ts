import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '../entities/notification.entity';
import { NotificationTemplate } from '../entities/notification-template.entity';
import { UserNotificationPreference } from '../entities/user-notification-preference.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    @InjectRepository(NotificationTemplate)
    private templateRepository: Repository<NotificationTemplate>,
    @InjectRepository(UserNotificationPreference)
    private preferenceRepository: Repository<UserNotificationPreference>,
  ) {}

  async sendNotification(userId: string, type: string, title: string, body: string, data?: any, channel = 'push'): Promise<Notification> {
    const notification = this.notificationRepository.create({
      userId,
      type,
      title,
      body,
      data,
      channel,
      status: 'sent',
      sentAt: new Date(),
    });

    return this.notificationRepository.save(notification);
  }

  async getUserNotifications(userId: string): Promise<Notification[]> {
    return this.notificationRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async markAsRead(notificationId: string): Promise<Notification> {
    await this.notificationRepository.update(notificationId, {
      status: 'read',
      readAt: new Date(),
    });
    return this.notificationRepository.findOne({ where: { id: notificationId } });
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.notificationRepository.count({
      where: { userId, status: 'sent' },
    });
  }

  async getPreferences(userId: string): Promise<UserNotificationPreference> {
    let prefs = await this.preferenceRepository.findOne({ where: { userId } });
    if (!prefs) {
      prefs = this.preferenceRepository.create({ userId });
      prefs = await this.preferenceRepository.save(prefs);
    }
    return prefs;
  }

  async updatePreferences(userId: string, preferences: Partial<UserNotificationPreference>): Promise<UserNotificationPreference> {
    await this.preferenceRepository.update({ userId }, preferences);
    return this.getPreferences(userId);
  }

  async sendBulkNotification(userIds: string[], type: string, title: string, body: string): Promise<Notification[]> {
    const notifications = userIds.map(userId =>
      this.notificationRepository.create({
        userId,
        type,
        title,
        body,
        channel: 'push',
        status: 'sent',
        sentAt: new Date(),
      }),
    );

    return this.notificationRepository.save(notifications);
  }

  async getNotificationStats() {
    const totalSent = await this.notificationRepository.count();
    const totalRead = await this.notificationRepository.count({ where: { status: 'read' } });
    const todaySent = await this.notificationRepository
      .createQueryBuilder('notification')
      .where('DATE(notification.createdAt) = CURRENT_DATE')
      .getCount();

    return {
      totalSent,
      totalRead,
      readRate: totalSent > 0 ? (totalRead / totalSent) * 100 : 0,
      todaySent,
    };
  }
}
