export declare class MlModel {
    id: string;
    name: string;
    modelType: string;
    version: string;
    algorithm: string;
    hyperparameters: Record<string, any>;
    metrics: Record<string, any>;
    modelPath: string;
    isActive: boolean;
    trainedAt: Date;
    createdAt: Date;
}
