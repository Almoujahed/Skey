import { Product } from './product.entity';
export declare class Category {
    id: string;
    parent: Category;
    parentId: string;
    children: Category[];
    name: string;
    nameAr: string;
    slug: string;
    description: string;
    imageUrl: string;
    icon: string;
    sortOrder: number;
    isActive: boolean;
    isFeatured: boolean;
    metadata: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
    products: Product[];
}
