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
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const ml_model_entity_1 = require("../entities/ml-model.entity");
const demand_forecast_entity_1 = require("../entities/demand-forecast.entity");
const recommendation_log_entity_1 = require("../entities/recommendation-log.entity");
const product_entity_1 = require("../entities/product.entity");
let AiService = class AiService {
    constructor(mlModelRepository, forecastRepository, recommendationRepository, productRepository) {
        this.mlModelRepository = mlModelRepository;
        this.forecastRepository = forecastRepository;
        this.recommendationRepository = recommendationRepository;
        this.productRepository = productRepository;
    }
    async predictDemand(productId, days = 7) {
        const product = await this.productRepository.findOne({ where: { id: productId } });
        if (!product)
            throw new Error('Product not found');
        const forecasts = [];
        const baseDemand = Math.random() * 50 + 10;
        for (let i = 0; i < days; i++) {
            const date = new Date();
            date.setDate(date.getDate() + i);
            const predictedQty = Math.round(baseDemand + (Math.random() - 0.5) * 20);
            const confidence = Math.round(predictedQty * 0.2);
            const forecast = this.forecastRepository.create({
                productId,
                forecastDate: date,
                predictedQuantity: predictedQty,
                confidenceLower: Math.max(0, predictedQty - confidence),
                confidenceUpper: predictedQty + confidence,
                confidenceLevel: 95,
            });
            forecasts.push(forecast);
        }
        return this.forecastRepository.save(forecasts);
    }
    async getDemandForecast(productId, days = 7) {
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + days);
        return this.forecastRepository.find({
            where: {
                productId,
                forecastDate: Between(startDate, endDate),
            },
            order: { forecastDate: 'ASC' },
        });
    }
    async getRecommendations(userId, type = 'personalized', limit = 10) {
        const products = await this.productRepository
            .createQueryBuilder('product')
            .where('product.isActive = :active', { active: true })
            .orderBy('RANDOM()')
            .take(limit)
            .getMany();
        const logs = products.map(product => this.recommendationRepository.create({
            userId,
            productId: product.id,
            recommendationType: type,
            score: Math.random(),
        }));
        await this.recommendationRepository.save(logs);
        return products;
    }
    async getTrendingProducts(limit = 10) {
        return this.productRepository.find({
            where: { isActive: true },
            order: { rating: 'DESC', reviewCount: 'DESC' },
            take: limit,
        });
    }
    async getSimilarProducts(productId, limit = 8) {
        const targetProduct = await this.productRepository.findOne({
            where: { id: productId },
            relations: { category: true, brand: true },
        });
        if (!targetProduct) {
            return this.productRepository
                .createQueryBuilder('product')
                .where('product.isActive = :active', { active: true })
                .andWhere('product.id != :productId', { productId })
                .orderBy('RANDOM()')
                .take(limit)
                .getMany();
        }
        const categoryId = targetProduct.categoryId;
        const brandId = targetProduct.brandId;
        const tags = targetProduct.tags || [];
        let query = this.productRepository
            .createQueryBuilder('product')
            .leftJoinAndSelect('product.category', 'category')
            .leftJoinAndSelect('product.brand', 'brand')
            .leftJoinAndSelect('product.images', 'images')
            .where('product.isActive = :active', { active: true })
            .andWhere('product.id != :productId', { productId });
        const scoreParts = [];
        if (categoryId) {
            scoreParts.push(`CASE WHEN product.categoryId = :categoryId THEN 30 ELSE 0 END`);
        }
        if (brandId) {
            scoreParts.push(`CASE WHEN product.brandId = :brandId THEN 20 ELSE 0 END`);
        }
        if (tags.length > 0) {
            scoreParts.push(`CASE WHEN product.tags && ARRAY[:...tags] THEN 15 ELSE 0 END`);
        }
        scoreParts.push(`CASE WHEN product.isFeatured = true THEN 5 ELSE 0 END`);
        scoreParts.push(`CASE WHEN product.isNew = true THEN 3 ELSE 0 END`);
        scoreParts.push(`COALESCE(product.rating, 0) * 2`);
        if (scoreParts.length > 0) {
            query.addSelect(`(${scoreParts.join(' + ')})`, 'relevance_score');
        }
        if (categoryId)
            query.setParameter('categoryId', categoryId);
        if (brandId)
            query.setParameter('brandId', brandId);
        if (tags.length > 0)
            query.setParameter('tags', tags);
        query.orderBy('relevance_score', 'DESC')
            .addOrderBy('product.rating', 'DESC')
            .addOrderBy('product.createdAt', 'DESC')
            .take(limit);
        return query.getMany();
    }
    async getFrequentlyBoughtTogether(productId, limit = 5) {
        const targetProduct = await this.productRepository.findOne({
            where: { id: productId },
            relations: { category: true },
        });
        if (!targetProduct) {
            return this.productRepository
                .createQueryBuilder('product')
                .where('product.isActive = :active', { active: true })
                .andWhere('product.id != :productId', { productId })
                .orderBy('RANDOM()')
                .take(limit)
                .getMany();
        }
        const categoryId = targetProduct.categoryId;
        const tags = targetProduct.tags || [];
        const complementaryTags = {
            'breakfast': ['dairy', 'bread', 'juice', 'honey', 'jam'],
            'dairy': ['breakfast', 'bread', 'cereal', 'coffee'],
            'bread': ['dairy', 'breakfast', 'jam', 'honey', 'cheese'],
            'fruit': ['yogurt', 'cereal', 'juice', 'smoothie'],
            'vegetable': ['cooking', 'oil', 'spices', 'sauce'],
            'meat': ['cooking', 'spices', 'sauce', 'vegetable'],
            'snack': ['drink', 'beverage', 'juice'],
            'drink': ['snack', 'party', 'ice'],
            'coffee': ['breakfast', 'dairy', 'sweet', 'biscuit'],
            'tea': ['breakfast', 'honey', 'biscuit', 'sweet'],
            'pasta': ['sauce', 'cheese', 'cooking', 'oil'],
            'rice': ['cooking', 'spices', 'sauce', 'curry'],
            'cooking': ['vegetable', 'meat', 'spices', 'oil'],
            'organic': ['healthy', 'fresh', 'natural'],
            'baby': ['diaper', 'wipes', 'formula', 'care'],
            'cleaning': ['household', 'laundry', 'kitchen'],
            'personal-care': ['beauty', 'hygiene', 'care'],
        };
        let relatedTags = [];
        for (const tag of tags) {
            const lowerTag = tag.toLowerCase();
            for (const [key, values] of Object.entries(complementaryTags)) {
                if (lowerTag.includes(key) || key.includes(lowerTag)) {
                    relatedTags = [...relatedTags, ...values];
                }
            }
        }
        relatedTags = [...new Set(relatedTags)];
        let query = this.productRepository
            .createQueryBuilder('product')
            .leftJoinAndSelect('product.category', 'category')
            .leftJoinAndSelect('product.images', 'images')
            .where('product.isActive = :active', { active: true })
            .andWhere('product.id != :productId', { productId });
        const scoreParts = [];
        if (categoryId) {
            scoreParts.push(`CASE WHEN product.categoryId = :categoryId THEN 25 ELSE 0 END`);
        }
        if (relatedTags.length > 0) {
            scoreParts.push(`CASE WHEN product.tags && ARRAY[:...relatedTags] THEN 20 ELSE 0 END`);
        }
        if (categoryId) {
            scoreParts.push(`CASE WHEN product.categoryId != :categoryId THEN 10 ELSE 0 END`);
        }
        scoreParts.push(`CASE WHEN product.isFeatured = true THEN 5 ELSE 0 END`);
        scoreParts.push(`COALESCE(product.rating, 0) * 2`);
        if (scoreParts.length > 0) {
            query.addSelect(`(${scoreParts.join(' + ')})`, 'fbt_score');
        }
        if (categoryId)
            query.setParameter('categoryId', categoryId);
        if (relatedTags.length > 0)
            query.setParameter('relatedTags', relatedTags);
        query.orderBy('fbt_score', 'DESC')
            .addOrderBy('product.rating', 'DESC')
            .take(limit);
        return query.getMany();
    }
    async predictChurn(userId) {
        const probability = Math.random();
        let risk;
        let factors;
        if (probability > 0.7) {
            risk = 'high';
            factors = ['No orders in 30 days', 'Low engagement', 'Price sensitivity'];
        }
        else if (probability > 0.4) {
            risk = 'medium';
            factors = ['Decreasing order frequency', 'Competitor usage'];
        }
        else {
            risk = 'low';
            factors = ['Regular orders', 'High engagement'];
        }
        return { risk, probability, factors };
    }
    async optimizePrice(productId) {
        const product = await this.productRepository.findOne({ where: { id: productId } });
        if (!product)
            throw new Error('Product not found');
        const currentPrice = product.basePrice;
        const priceElasticity = -1.5;
        const priceChange = (Math.random() - 0.5) * 0.2;
        const recommendedPrice = currentPrice * (1 + priceChange);
        const demandChange = priceElasticity * priceChange;
        const expectedDemand = 100 * (1 + demandChange);
        const expectedRevenue = recommendedPrice * expectedDemand;
        return {
            currentPrice,
            recommendedPrice: parseFloat(recommendedPrice.toFixed(2)),
            expectedDemand: Math.round(expectedDemand),
            expectedRevenue: parseFloat(expectedRevenue.toFixed(2)),
        };
    }
    async getModels() {
        return this.mlModelRepository.find({ order: { createdAt: 'DESC' } });
    }
    async trainModel(modelType, name) {
        const model = this.mlModelRepository.create({
            name,
            modelType,
            version: '1.0.0',
            algorithm: modelType === 'demand_forecast' ? 'Prophet' : 'XGBoost',
            metrics: {
                accuracy: Math.random() * 0.2 + 0.8,
                precision: Math.random() * 0.2 + 0.8,
                recall: Math.random() * 0.2 + 0.8,
            },
            isActive: true,
            trainedAt: new Date(),
        });
        return this.mlModelRepository.save(model);
    }
    async getAiStats() {
        const totalModels = await this.mlModelRepository.count();
        const activeModels = await this.mlModelRepository.count({ where: { isActive: true } });
        const totalForecasts = await this.forecastRepository.count();
        const totalRecommendations = await this.recommendationRepository.count();
        const avgRecommendationScore = await this.recommendationRepository
            .createQueryBuilder('rec')
            .select('AVG(rec.score)', 'avg')
            .getRawOne();
        return {
            totalModels,
            activeModels,
            totalForecasts,
            totalRecommendations,
            avgRecommendationScore: parseFloat(avgRecommendationScore?.avg || 0),
        };
    }
};
exports.AiService = AiService;
exports.AiService = AiService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ml_model_entity_1.MlModel)),
    __param(1, (0, typeorm_1.InjectRepository)(demand_forecast_entity_1.DemandForecast)),
    __param(2, (0, typeorm_1.InjectRepository)(recommendation_log_entity_1.RecommendationLog)),
    __param(3, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AiService);
function Between(start, end) {
    return { $between: [start, end] };
}
//# sourceMappingURL=ai.service.js.map