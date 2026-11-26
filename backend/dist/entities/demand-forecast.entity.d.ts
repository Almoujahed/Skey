import { Product } from './product.entity';
import { Warehouse } from './warehouse.entity';
import { MlModel } from './ml-model.entity';
export declare class DemandForecast {
    id: string;
    product: Product;
    productId: string;
    warehouse: Warehouse;
    warehouseId: string;
    model: MlModel;
    modelId: string;
    forecastDate: Date;
    predictedQuantity: number;
    confidenceLower: number;
    confidenceUpper: number;
    confidenceLevel: number;
    actualQuantity: number;
    accuracy: number;
    createdAt: Date;
}
