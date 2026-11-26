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
exports.RecommendationLog = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const product_entity_1 = require("./product.entity");
const ml_model_entity_1 = require("./ml-model.entity");
let RecommendationLog = class RecommendationLog {
};
exports.RecommendationLog = RecommendationLog;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], RecommendationLog.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], RecommendationLog.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    __metadata("design:type", String)
], RecommendationLog.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => ml_model_entity_1.MlModel, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'model_id' }),
    __metadata("design:type", ml_model_entity_1.MlModel)
], RecommendationLog.prototype, "model", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'model_id', nullable: true }),
    __metadata("design:type", String)
], RecommendationLog.prototype, "modelId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => product_entity_1.Product),
    (0, typeorm_1.JoinColumn)({ name: 'product_id' }),
    __metadata("design:type", product_entity_1.Product)
], RecommendationLog.prototype, "product", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'product_id' }),
    __metadata("design:type", String)
], RecommendationLog.prototype, "productId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'recommendation_type' }),
    __metadata("design:type", String)
], RecommendationLog.prototype, "recommendationType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 4 }),
    __metadata("design:type", Number)
], RecommendationLog.prototype, "score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], RecommendationLog.prototype, "context", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], RecommendationLog.prototype, "clicked", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], RecommendationLog.prototype, "converted", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], RecommendationLog.prototype, "createdAt", void 0);
exports.RecommendationLog = RecommendationLog = __decorate([
    (0, typeorm_1.Entity)('recommendation_logs')
], RecommendationLog);
//# sourceMappingURL=recommendation-log.entity.js.map