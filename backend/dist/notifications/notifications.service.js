"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const notification_entity_1 = require("../entities/notification.entity");
const notification_template_entity_1 = require("../entities/notification-template.entity");
const user_notification_preference_entity_1 = require("../entities/user-notification-preference.entity");
let NotificationsService = class NotificationsService {
    constructor(notificationRepository, templateRepository, preferenceRepository) {
        this.notificationRepository = notificationRepository;
        this.templateRepository = templateRepository;
        this.preferenceRepository = preferenceRepository;
    }
    async sendNotification(userId, type, title, body, data, channel = 'push') {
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
    async getUserNotifications(userId) {
        return this.notificationRepository.find({
            where: { userId },
            order: { createdAt: 'DESC' },
            take: 50,
        });
    }
    async markAsRead(notificationId) {
        await this.notificationRepository.update(notificationId, {
            status: 'read',
            readAt: new Date(),
        });
        return this.notificationRepository.findOne({ where: { id: notificationId } });
    }
    async getUnreadCount(userId) {
        return this.notificationRepository.count({
            where: { userId, status: 'sent' },
        });
    }
    async getPreferences(userId) {
        let prefs = await this.preferenceRepository.findOne({ where: { userId } });
        if (!prefs) {
            prefs = this.preferenceRepository.create({ userId });
            prefs = await this.preferenceRepository.save(prefs);
        }
        return prefs;
    }
    async updatePreferences(userId, preferences) {
        await this.preferenceRepository.update({ userId }, preferences);
        return this.getPreferences(userId);
    }
    async sendBulkNotification(userIds, type, title, body) {
        const notifications = userIds.map(userId => this.notificationRepository.create({
            userId,
            type,
            title,
            body,
            channel: 'push',
            status: 'sent',
            sentAt: new Date(),
        }));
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
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_entity_1.Notification)),
    __param(1, (0, typeorm_1.InjectRepository)(notification_template_entity_1.NotificationTemplate)),
    __param(2, (0, typeorm_1.InjectRepository)(user_notification_preference_entity_1.UserNotificationPreference)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map