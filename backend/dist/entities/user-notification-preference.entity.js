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
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserNotificationPreference = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
let UserNotificationPreference = class UserNotificationPreference {
};
exports.UserNotificationPreference = UserNotificationPreference;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], UserNotificationPreference.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], UserNotificationPreference.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', unique: true }),
    __metadata("design:type", String)
], UserNotificationPreference.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'push_enabled', default: true }),
    __metadata("design:type", Boolean)
], UserNotificationPreference.prototype, "pushEnabled", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'email_enabled', default: true }),
    __metadata("design:type", Boolean)
], UserNotificationPreference.prototype, "emailEnabled", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sms_enabled', default: true }),
    __metadata("design:type", Boolean)
], UserNotificationPreference.prototype, "smsEnabled", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'marketing_enabled', default: true }),
    __metadata("design:type", Boolean)
], UserNotificationPreference.prototype, "marketingEnabled", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'order_updates_push', default: true }),
    __metadata("design:type", Boolean)
], UserNotificationPreference.prototype, "orderUpdatesPush", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'order_updates_email', default: true }),
    __metadata("design:type", Boolean)
], UserNotificationPreference.prototype, "orderUpdatesEmail", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'order_updates_sms', default: false }),
    __metadata("design:type", Boolean)
], UserNotificationPreference.prototype, "orderUpdatesSms", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'promotions_push', default: true }),
    __metadata("design:type", Boolean)
], UserNotificationPreference.prototype, "promotionsPush", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'promotions_email', default: true }),
    __metadata("design:type", Boolean)
], UserNotificationPreference.prototype, "promotionsEmail", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'promotions_sms', default: false }),
    __metadata("design:type", Boolean)
], UserNotificationPreference.prototype, "promotionsSms", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], UserNotificationPreference.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], UserNotificationPreference.prototype, "updatedAt", void 0);
exports.UserNotificationPreference = UserNotificationPreference = __decorate([
    (0, typeorm_1.Entity)('user_notification_preferences')
], UserNotificationPreference);
//# sourceMappingURL=user-notification-preference.entity.js.map