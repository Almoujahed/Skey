import { ProductsService } from './products.service';
export declare class ProductsController {
    private productsService;
    constructor(productsService: ProductsService);
    findAll(filters: any): Promise<import("../entities/product.entity").Product[]>;
    getFeatured(): Promise<import("../entities/product.entity").Product[]>;
    getNewArrivals(): Promise<import("../entities/product.entity").Product[]>;
    getCategories(): Promise<import("../entities/category.entity").Category[]>;
    getBrands(): Promise<import("../entities/brand.entity").Brand[]>;
    findById(id: string): Promise<import("../entities/product.entity").Product>;
    findBySlug(slug: string): Promise<import("../entities/product.entity").Product>;
    create(productData: any): Promise<import("../entities/product.entity").Product>;
    update(id: string, productData: any): Promise<import("../entities/product.entity").Product>;
    delete(id: string): Promise<{
        message: string;
    }>;
}
