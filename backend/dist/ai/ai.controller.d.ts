import { AiService } from './ai.service';
export declare class AiController {
    private aiService;
    constructor(aiService: AiService);
    getDemandForecast(productId: string, days?: number): Promise<import("../entities/demand-forecast.entity").DemandForecast[]>;
    getRecommendations(req: any, type?: string, limit?: number): Promise<import("../entities/product.entity").Product[]>;
    getTrendingProducts(limit?: number): Promise<import("../entities/product.entity").Product[]>;
    getSimilarProducts(productId: string, limit?: number): Promise<import("../entities/product.entity").Product[]>;
    getFrequentlyBoughtTogether(productId: string, limit?: number): Promise<import("../entities/product.entity").Product[]>;
    predictChurn(req: any): Promise<{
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
    getModels(): Promise<import("../entities/ml-model.entity").MlModel[]>;
    trainModel(body: {
        modelType: string;
        name: string;
    }): Promise<import("../entities/ml-model.entity").MlModel>;
    getStats(): Promise<{
        totalModels: number;
        activeModels: number;
        totalForecasts: number;
        totalRecommendations: number;
        avgRecommendationScore: number;
    }>;
}
