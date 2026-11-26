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
exports.DemandForecast = void 0;
const typeorm_1 = require("typeorm");
const product_entity_1 = require("./product.entity");
const warehouse_entity_1 = require("./warehouse.entity");
const ml_model_entity_1 = require("./ml-model.entity");
let DemandForecast = class DemandForecast {
};
exports.DemandForecast = DemandForecast;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], DemandForecast.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => product_entity_1.Product),
    (0, typeorm_1.JoinColumn)({ name: 'product_id' }),
    __metadata("design:type", product_entity_1.Product)
], DemandForecast.prototype, "product", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'product_id' }),
    __metadata("design:type", String)
], DemandForecast.prototype, "productId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => warehouse_entity_1.Warehouse, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'warehouse_id' }),
    __metadata("design:type", warehouse_entity_1.Warehouse)
], DemandForecast.prototype, "warehouse", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'warehouse_id', nullable: true }),
    __metadata("design:type", String)
], DemandForecast.prototype, "warehouseId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => ml_model_entity_1.MlModel, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'model_id' }),
    __metadata("design:type", ml_model_entity_1.MlModel)
], DemandForecast.prototype, "model", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'model_id', nullable: true }),
    __metadata("design:type", String)
], DemandForecast.prototype, "modelId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'forecast_date' }),
    __metadata("design:type", Date)
], DemandForecast.prototype, "forecastDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'predicted_quantity', type: 'decimal', precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], DemandForecast.prototype, "predictedQuantity", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'confidence_lower', type: 'decimal', precision: 10, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], DemandForecast.prototype, "confidenceLower", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'confidence_upper', type: 'decimal', precision: 10, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], DemandForecast.prototype, "confidenceUpper", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'confidence_level', type: 'decimal', precision: 5, scale: 2, default: 95.00 }),
    __metadata("design:type", Number)
], DemandForecast.prototype, "confidenceLevel", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'actual_quantity', type: 'decimal', precision: 10, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], DemandForecast.prototype, "actualQuantity", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], DemandForecast.prototype, "accuracy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], DemandForecast.prototype, "createdAt", void 0);
exports.DemandForecast = DemandForecast = __decorate([
    (0, typeorm_1.Entity)('demand_forecasts')
], DemandForecast);
//# sourceMappingURL=demand-forecast.entity.js.map