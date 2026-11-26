import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
import { Category } from '../entities/category.entity';
import { Brand } from '../entities/brand.entity';
export declare class ProductsService {
    private productRepository;
    private categoryRepository;
    private brandRepository;
    constructor(productRepository: Repository<Product>, categoryRepository: Repository<Category>, brandRepository: Repository<Brand>);
    findAll(filters?: any): Promise<Product[]>;
    findById(id: string): Promise<Product | null>;
    findBySlug(slug: string): Promise<Product | null>;
    create(productData: Partial<Product>): Promise<Product>;
    update(id: string, productData: Partial<Product>): Promise<Product>;
    delete(id: string): Promise<void>;
    getCategories(): Promise<Category[]>;
    getBrands(): Promise<Brand[]>;
    getFeatured(): Promise<Product[]>;
    getNewArrivals(): Promise<Product[]>;
}
