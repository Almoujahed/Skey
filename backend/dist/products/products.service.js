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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const product_entity_1 = require("../entities/product.entity");
const category_entity_1 = require("../entities/category.entity");
const brand_entity_1 = require("../entities/brand.entity");
let ProductsService = class ProductsService {
    constructor(productRepository, categoryRepository, brandRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
    }
    async findAll(filters) {
        const query = this.productRepository.createQueryBuilder('product')
            .leftJoinAndSelect('product.category', 'category')
            .leftJoinAndSelect('product.brand', 'brand')
            .leftJoinAndSelect('product.images', 'images')
            .leftJoinAndSelect('product.inventory', 'inventory')
            .where('product.isActive = :active', { active: true });
        if (filters?.category) {
            query.andWhere('category.slug = :category', { category: filters.category });
        }
        if (filters?.search) {
            query.andWhere('product.name ILIKE :search OR product.nameAr ILIKE :search', { search: `%${filters.search}%` });
        }
        if (filters?.minPrice) {
            query.andWhere('product.basePrice >= :minPrice', { minPrice: filters.minPrice });
        }
        if (filters?.maxPrice) {
            query.andWhere('product.basePrice <= :maxPrice', { maxPrice: filters.maxPrice });
        }
        if (filters?.isFeatured) {
            query.andWhere('product.isFeatured = :featured', { featured: true });
        }
        if (filters?.isNew) {
            query.andWhere('product.isNew = :new', { new: true });
        }
        return query.getMany();
    }
    async findById(id) {
        return this.productRepository.findOne({
            where: { id },
            relations: { category: true, brand: true, images: true, variants: true, inventory: true, reviews: true },
        });
    }
    async findBySlug(slug) {
        return this.productRepository.findOne({
            where: { slug },
            relations: { category: true, brand: true, images: true, variants: true, inventory: true, reviews: true },
        });
    }
    async create(productData) {
        const product = this.productRepository.create(productData);
        return this.productRepository.save(product);
    }
    async update(id, productData) {
        await this.productRepository.update(id, productData);
        return this.findById(id);
    }
    async delete(id) {
        await this.productRepository.update(id, { isActive: false });
    }
    async getCategories() {
        return this.categoryRepository.find({
            where: { isActive: true },
            relations: { children: true },
            order: { sortOrder: 'ASC' },
        });
    }
    async getBrands() {
        return this.brandRepository.find({ where: { isActive: true } });
    }
    async getFeatured() {
        return this.productRepository.find({
            where: { isFeatured: true, isActive: true },
            relations: { category: true, images: true },
            take: 10,
        });
    }
    async getNewArrivals() {
        return this.productRepository.find({
            where: { isNew: true, isActive: true },
            relations: { category: true, images: true },
            order: { createdAt: 'DESC' },
            take: 10,
        });
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __param(1, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __param(2, (0, typeorm_1.InjectRepository)(brand_entity_1.Brand)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ProductsService);
//# sourceMappingURL=products.service.js.map