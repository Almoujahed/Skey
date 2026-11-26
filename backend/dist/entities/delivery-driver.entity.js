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
exports.DeliveryDriver = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
let DeliveryDriver = class DeliveryDriver {
};
exports.DeliveryDriver = DeliveryDriver;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], DeliveryDriver.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], DeliveryDriver.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', unique: true }),
    __metadata("design:type", String)
], DeliveryDriver.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'driver_code', unique: true, length: 50 }),
    __metadata("design:type", String)
], DeliveryDriver.prototype, "driverCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'vehicle_type', nullable: true }),
    __metadata("design:type", String)
], DeliveryDriver.prototype, "vehicleType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'vehicle_number', nullable: true }),
    __metadata("design:type", String)
], DeliveryDriver.prototype, "vehicleNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'license_number', nullable: true }),
    __metadata("design:type", String)
], DeliveryDriver.prototype, "licenseNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'license_expiry', nullable: true }),
    __metadata("design:type", Date)
], DeliveryDriver.prototype, "licenseExpiry", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], DeliveryDriver.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_available', default: true }),
    __metadata("design:type", Boolean)
], DeliveryDriver.prototype, "isAvailable", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 8, nullable: true }),
    __metadata("design:type", Number)
], DeliveryDriver.prototype, "latitude", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 11, scale: 8, nullable: true }),
    __metadata("design:type", Number)
], DeliveryDriver.prototype, "longitude", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_location_updated_at', nullable: true }),
    __metadata("design:type", Date)
], DeliveryDriver.prototype, "lastLocationUpdatedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 2, scale: 1, default: 0 }),
    __metadata("design:type", Number)
], DeliveryDriver.prototype, "rating", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_deliveries', default: 0 }),
    __metadata("design:type", Number)
], DeliveryDriver.prototype, "totalDeliveries", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_earnings', type: 'decimal', precision: 12, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], DeliveryDriver.prototype, "totalEarnings", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], DeliveryDriver.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], DeliveryDriver.prototype, "updatedAt", void 0);
exports.DeliveryDriver = DeliveryDriver = __decorate([
    (0, typeorm_1.Entity)('delivery_drivers')
], DeliveryDriver);
//# sourceMappingURL=delivery-driver.entity.js.map