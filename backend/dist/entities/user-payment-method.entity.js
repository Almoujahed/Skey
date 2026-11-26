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
exports.UserPaymentMethod = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
let UserPaymentMethod = class UserPaymentMethod {
};
exports.UserPaymentMethod = UserPaymentMethod;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], UserPaymentMethod.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.paymentMethods),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], UserPaymentMethod.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    __metadata("design:type", String)
], UserPaymentMethod.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'payment_type' }),
    __metadata("design:type", String)
], UserPaymentMethod.prototype, "paymentType", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], UserPaymentMethod.prototype, "provider", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], UserPaymentMethod.prototype, "token", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_four', nullable: true }),
    __metadata("design:type", String)
], UserPaymentMethod.prototype, "lastFour", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'expiry_month', nullable: true }),
    __metadata("design:type", String)
], UserPaymentMethod.prototype, "expiryMonth", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'expiry_year', nullable: true }),
    __metadata("design:type", String)
], UserPaymentMethod.prototype, "expiryYear", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'card_brand', nullable: true }),
    __metadata("design:type", String)
], UserPaymentMethod.prototype, "cardBrand", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_default', default: false }),
    __metadata("design:type", Boolean)
], UserPaymentMethod.prototype, "isDefault", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], UserPaymentMethod.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], UserPaymentMethod.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], UserPaymentMethod.prototype, "updatedAt", void 0);
exports.UserPaymentMethod = UserPaymentMethod = __decorate([
    (0, typeorm_1.Entity)('user_payment_methods')
], UserPaymentMethod);
//# sourceMappingURL=user-payment-method.entity.js.map