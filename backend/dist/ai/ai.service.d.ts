import { Repository } from 'typeorm';
import { MlModel } from '../entities/ml-model.entity';
import { DemandForecast } from '../entities/demand-forecast.entity';
import { RecommendationLog } from '../entities/recommendation-log.entity';
import { Product } from '../entities/product.entity';
export declare class AiService {
    private mlModelRepository;
    private forecastRepository;
    private recommendationRepository;
    private productRepository;
    constructor(mlModelRepository: Repository<MlModel>, forecastRepository: Repository<DemandForecast>, recommendationRepository: Repository<RecommendationLog>, productRepository: Repository<Product>);
    predictDemand(productId: string, days?: number): Promise<DemandForecast[]>;
    getDemandForecast(productId: string, days?: number): Promise<DemandForecast[]>;
    getRecommendations(userId: string, type?: string, limit?: number): Promise<Product[]>;
    getTrendingProducts(limit?: number): Promise<Product[]>;
    getSimilarProducts(productId: string, limit?: number): Promise<Product[]>;
    getFrequentlyBoughtTogether(productId: string, limit?: number): Promise<Product[]>;
    predictChurn(userId: string): Promise<{
        risk: string;
        probability: number;
        factors: string[];
    }>;
    optimizePrice(productId: string): Promise<{
        currentPrice: number;
        recommendedPrice: number;
        expectedDemand: number;
        expectedRevenue: number;
    }>;
    getModels(): Promise<MlModel[]>;
    trainModel(modelType: string, name: string): Promise<MlModel>;
    getAiStats(): Promise<{
        totalModels: number;
        activeModels: number;
        totalForecasts: number;
        totalRecommendations: number;
        avgRecommendationScore: number;
    }>;
}
