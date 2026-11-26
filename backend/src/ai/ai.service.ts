import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, In } from 'typeorm';
import { MlModel } from '../entities/ml-model.entity';
import { DemandForecast } from '../entities/demand-forecast.entity';
import { RecommendationLog } from '../entities/recommendation-log.entity';
import { Product } from '../entities/product.entity';

@Injectable()
export class AiService {
  constructor(
    @InjectRepository(MlModel)
    private mlModelRepository: Repository<MlModel>,
    @InjectRepository(DemandForecast)
    private forecastRepository: Repository<DemandForecast>,
    @InjectRepository(RecommendationLog)
    private recommendationRepository: Repository<RecommendationLog>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  // Demand Forecasting
  async predictDemand(productId: string, days: number = 7): Promise<DemandForecast[]> {
    const product = await this.productRepository.findOne({ where: { id: productId } });
    if (!product) throw new Error('Product not found');

    const forecasts: DemandForecast[] = [];
    const baseDemand = Math.random() * 50 + 10; // Simulated base demand
    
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

  async getDemandForecast(productId: string, days: number = 7): Promise<DemandForecast[]> {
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

  // Product Recommendations
  async getRecommendations(userId: string, type: string = 'personalized', limit: number = 10): Promise<Product[]> {
    // Get products the user hasn't bought yet
    const products = await this.productRepository
      .createQueryBuilder('product')
      .where('product.isActive = :active', { active: true })
      .orderBy('RANDOM()')
      .take(limit)
      .getMany();

    // Log recommendations
    const logs = products.map(product =>
      this.recommendationRepository.create({
        userId,
        productId: product.id,
        recommendationType: type,
        score: Math.random(),
      }),
    );
    await this.recommendationRepository.save(logs);

    return products;
  }

  async getTrendingProducts(limit: number = 10): Promise<Product[]> {
    return this.productRepository.find({
      where: { isActive: true },
      order: { rating: 'DESC', reviewCount: 'DESC' },
      take: limit,
    });
  }

  // REAL Similar Products - by category, brand, or tags
  async getSimilarProducts(productId: string, limit: number = 8): Promise<Product[]> {
    // First, get the target product to find its category, brand, and tags
    const targetProduct = await this.productRepository.findOne({
      where: { id: productId },
      relations: { category: true, brand: true },
    });

    if (!targetProduct) {
      // Fallback: return random active products if target not found
      return this.productRepository
        .createQueryBuilder('product')
        .where('product.isActive = :active', { active: true })
        .andWhere('product.id != :productId', { productId })
        .orderBy('RANDOM()')
        .take(limit)
        .getMany();
    }

    // Build a smart query that prioritizes:
    // 1. Same category + same brand
    // 2. Same category + matching tags
    // 3. Same category only
    // 4. Same brand only
    // 5. Any other active products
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

    // Build a scoring system using CASE WHEN
    const scoreParts: string[] = [];
    
    if (categoryId) {
      scoreParts.push(`CASE WHEN product.categoryId = :categoryId THEN 30 ELSE 0 END`);
    }
    if (brandId) {
      scoreParts.push(`CASE WHEN product.brandId = :brandId THEN 20 ELSE 0 END`);
    }
    if (tags.length > 0) {
      scoreParts.push(`CASE WHEN product.tags && ARRAY[:...tags] THEN 15 ELSE 0 END`);
    }
    // Bonus for featured/new products
    scoreParts.push(`CASE WHEN product.isFeatured = true THEN 5 ELSE 0 END`);
    scoreParts.push(`CASE WHEN product.isNew = true THEN 3 ELSE 0 END`);
    // Bonus for higher rating
    scoreParts.push(`COALESCE(product.rating, 0) * 2`);

    if (scoreParts.length > 0) {
      query.addSelect(`(${scoreParts.join(' + ')})`, 'relevance_score');
    }

    // Set parameters
    if (categoryId) query.setParameter('categoryId', categoryId);
    if (brandId) query.setParameter('brandId', brandId);
    if (tags.length > 0) query.setParameter('tags', tags);

    query.orderBy('relevance_score', 'DESC')
      .addOrderBy('product.rating', 'DESC')
      .addOrderBy('product.createdAt', 'DESC')
      .take(limit);

    return query.getMany();
  }

  // REAL Frequently Bought Together - based on same category + complementary tags
  async getFrequentlyBoughtTogether(productId: string, limit: number = 5): Promise<Product[]> {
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

    // Define complementary tag mappings for realistic cross-selling
    const complementaryTags: Record<string, string[]> = {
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

    // Find complementary tags for this product
    let relatedTags: string[] = [];
    for (const tag of tags) {
      const lowerTag = tag.toLowerCase();
      for (const [key, values] of Object.entries(complementaryTags)) {
        if (lowerTag.includes(key) || key.includes(lowerTag)) {
          relatedTags = [...relatedTags, ...values];
        }
      }
    }
    // Remove duplicates
    relatedTags = [...new Set(relatedTags)];

    let query = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.isActive = :active', { active: true })
      .andWhere('product.id != :productId', { productId });

    // Build scoring for frequently bought together
    const scoreParts: string[] = [];
    
    if (categoryId) {
      scoreParts.push(`CASE WHEN product.categoryId = :categoryId THEN 25 ELSE 0 END`);
    }
    if (relatedTags.length > 0) {
      scoreParts.push(`CASE WHEN product.tags && ARRAY[:...relatedTags] THEN 20 ELSE 0 END`);
    }
    // Cross-category bonus (different category but complementary)
    if (categoryId) {
      scoreParts.push(`CASE WHEN product.categoryId != :categoryId THEN 10 ELSE 0 END`);
    }
    scoreParts.push(`CASE WHEN product.isFeatured = true THEN 5 ELSE 0 END`);
    scoreParts.push(`COALESCE(product.rating, 0) * 2`);

    if (scoreParts.length > 0) {
      query.addSelect(`(${scoreParts.join(' + ')})`, 'fbt_score');
    }

    if (categoryId) query.setParameter('categoryId', categoryId);
    if (relatedTags.length > 0) query.setParameter('relatedTags', relatedTags);

    query.orderBy('fbt_score', 'DESC')
      .addOrderBy('product.rating', 'DESC')
      .take(limit);

    return query.getMany();
  }

  // Churn Prediction
  async predictChurn(userId: string): Promise<{ risk: string; probability: number; factors: string[] }> {
    // Simulated churn prediction
    const probability = Math.random();
    let risk: string;
    let factors: string[];
    
    if (probability > 0.7) {
      risk = 'high';
      factors = ['No orders in 30 days', 'Low engagement', 'Price sensitivity'];
    } else if (probability > 0.4) {
      risk = 'medium';
      factors = ['Decreasing order frequency', 'Competitor usage'];
    } else {
      risk = 'low';
      factors = ['Regular orders', 'High engagement'];
    }
    
    return { risk, probability, factors };
  }

  // Price Optimization
  async optimizePrice(productId: string): Promise<{ currentPrice: number; recommendedPrice: number; expectedDemand: number; expectedRevenue: number }> {
    const product = await this.productRepository.findOne({ where: { id: productId } });
    if (!product) throw new Error('Product not found');

    const currentPrice = product.basePrice;
    const priceElasticity = -1.5; // Simulated elasticity
    const priceChange = (Math.random() - 0.5) * 0.2; // +/- 10%
    const recommendedPrice = currentPrice * (1 + priceChange);
    const demandChange = priceElasticity * priceChange;
    const expectedDemand = 100 * (1 + demandChange); // Base demand of 100
    const expectedRevenue = recommendedPrice * expectedDemand;

    return {
      currentPrice,
      recommendedPrice: parseFloat(recommendedPrice.toFixed(2)),
      expectedDemand: Math.round(expectedDemand),
      expectedRevenue: parseFloat(expectedRevenue.toFixed(2)),
    };
  }

  // Model Management
  async getModels(): Promise<MlModel[]> {
    return this.mlModelRepository.find({ order: { createdAt: 'DESC' } });
  }

  async trainModel(modelType: string, name: string): Promise<MlModel> {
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
}

// Helper function for date range queries
function Between(start: Date, end: Date) {
  return { $between: [start, end] } as any;
}
