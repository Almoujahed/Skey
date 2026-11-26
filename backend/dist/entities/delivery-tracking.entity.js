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
exports.DeliveryTracking = void 0;
const typeorm_1 = require("typeorm");
const order_entity_1 = require("./order.entity");
const delivery_driver_entity_1 = require("./delivery-driver.entity");
let DeliveryTracking = class DeliveryTracking {
};
exports.DeliveryTracking = DeliveryTracking;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], DeliveryTracking.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => order_entity_1.Order),
    (0, typeorm_1.JoinColumn)({ name: 'order_id' }),
    __metadata("design:type", order_entity_1.Order)
], DeliveryTracking.prototype, "order", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'order_id' }),
    __metadata("design:type", String)
], DeliveryTracking.prototype, "orderId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => delivery_driver_entity_1.DeliveryDriver, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'driver_id' }),
    __metadata("design:type", delivery_driver_entity_1.DeliveryDriver)
], DeliveryTracking.prototype, "driver", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'driver_id', nullable: true }),
    __metadata("design:type", String)
], DeliveryTracking.prototype, "driverId", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], DeliveryTracking.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 8, nullable: true }),
    __metadata("design:type", Number)
], DeliveryTracking.prototype, "latitude", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 11, scale: 8, nullable: true }),
    __metadata("design:type", Number)
], DeliveryTracking.prototype, "longitude", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'accuracy_meters', type: 'decimal', precision: 8, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], DeliveryTracking.prototype, "accuracyMeters", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'speed_kmh', type: 'decimal', precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], DeliveryTracking.prototype, "speedKmh", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'battery_level', nullable: true }),
    __metadata("design:type", Number)
], DeliveryTracking.prototype, "batteryLevel", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], DeliveryTracking.prototype, "notes", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], DeliveryTracking.prototype, "createdAt", void 0);
exports.DeliveryTracking = DeliveryTracking = __decorate([
    (0, typeorm_1.Entity)('delivery_tracking')
], DeliveryTracking);
//# sourceMappingURL=delivery-tracking.entity.js.map