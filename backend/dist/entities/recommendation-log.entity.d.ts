import { User } from './user.entity';
import { Product } from './product.entity';
import { MlModel } from './ml-model.entity';
export declare class RecommendationLog {
    id: string;
    user: User;
    userId: string;
    model: MlModel;
    modelId: string;
    product: Product;
    productId: string;
    recommendationType: string;
    score: number;
    context: Record<string, any>;
    clicked: boolean;
    converted: boolean;
    createdAt: Date;
}
