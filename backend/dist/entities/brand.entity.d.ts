import { Product } from './product.entity';
export declare class Brand {
    id: string;
    name: string;
    nameAr: string;
    slug: string;
    description: string;
    logoUrl: string;
    website: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    products: Product[];
}
