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
exports.ProductInventory = void 0;
const typeorm_1 = require("typeorm");
const product_entity_1 = require("./product.entity");
const product_variant_entity_1 = require("./product-variant.entity");
const warehouse_entity_1 = require("./warehouse.entity");
let ProductInventory = class ProductInventory {
};
exports.ProductInventory = ProductInventory;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], ProductInventory.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => product_entity_1.Product, product => product.inventory),
    (0, typeorm_1.JoinColumn)({ name: 'product_id' }),
    __metadata("design:type", product_entity_1.Product)
], ProductInventory.prototype, "product", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'product_id' }),
    __metadata("design:type", String)
], ProductInventory.prototype, "productId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => product_variant_entity_1.ProductVariant, variant => variant.id, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'variant_id' }),
    __metadata("design:type", product_variant_entity_1.ProductVariant)
], ProductInventory.prototype, "variant", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'variant_id', nullable: true }),
    __metadata("design:type", String)
], ProductInventory.prototype, "variantId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => warehouse_entity_1.Warehouse, warehouse => warehouse.inventory),
    (0, typeorm_1.JoinColumn)({ name: 'warehouse_id' }),
    __metadata("design:type", warehouse_entity_1.Warehouse)
], ProductInventory.prototype, "warehouse", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'warehouse_id' }),
    __metadata("design:type", String)
], ProductInventory.prototype, "warehouseId", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], ProductInventory.prototype, "quantity", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reserved_quantity', default: 0 }),
    __metadata("design:type", Number)
], ProductInventory.prototype, "reservedQuantity", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'available_quantity', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], ProductInventory.prototype, "availableQuantity", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reorder_level', default: 10 }),
    __metadata("design:type", Number)
], ProductInventory.prototype, "reorderLevel", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reorder_quantity', default: 50 }),
    __metadata("design:type", Number)
], ProductInventory.prototype, "reorderQuantity", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_counted_at', nullable: true }),
    __metadata("design:type", Date)
], ProductInventory.prototype, "lastCountedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], ProductInventory.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], ProductInventory.prototype, "updatedAt", void 0);
exports.ProductInventory = ProductInventory = __decorate([
    (0, typeorm_1.Entity)('product_inventory'),
    (0, typeorm_1.Unique)(['productId', 'variantId', 'warehouseId'])
], ProductInventory);
//# sourceMappingURL=product-inventory.entity.js.map