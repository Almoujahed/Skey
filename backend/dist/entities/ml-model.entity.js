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
exports.MlModel = void 0;
const typeorm_1 = require("typeorm");
let MlModel = class MlModel {
};
exports.MlModel = MlModel;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], MlModel.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], MlModel.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'model_type' }),
    __metadata("design:type", String)
], MlModel.prototype, "modelType", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], MlModel.prototype, "version", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], MlModel.prototype, "algorithm", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], MlModel.prototype, "hyperparameters", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], MlModel.prototype, "metrics", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'model_path', nullable: true }),
    __metadata("design:type", String)
], MlModel.prototype, "modelPath", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', default: false }),
    __metadata("design:type", Boolean)
], MlModel.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'trained_at', nullable: true }),
    __metadata("design:type", Date)
], MlModel.prototype, "trainedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], MlModel.prototype, "createdAt", void 0);
exports.MlModel = MlModel = __decorate([
    (0, typeorm_1.Entity)('ml_models')
], MlModel);
//# sourceMappingURL=ml-model.entity.js.map