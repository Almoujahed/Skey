import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
import { Category } from '../entities/category.entity';
import { Brand } from '../entities/brand.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(Brand)
    private brandRepository: Repository<Brand>,
  ) {}

  async findAll(filters?: any): Promise<Product[]> {
    const query = this.productRepository.createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.brand', 'brand')
      .leftJoinAndSelect('product.images', 'images')
      .leftJoinAndSelect('product.inventory', 'inventory')
      .where('product.isActive = :active', { active: true });

    if (filters?.category) {
      query.andWhere('category.slug = :category', { category: filters.category });
    }

    if (filters?.search) {
      query.andWhere('product.name ILIKE :search OR product.nameAr ILIKE :search', { search: `%${filters.search}%` });
    }

    if (filters?.minPrice) {
      query.andWhere('product.basePrice >= :minPrice', { minPrice: filters.minPrice });
    }

    if (filters?.maxPrice) {
      query.andWhere('product.basePrice <= :maxPrice', { maxPrice: filters.maxPrice });
    }

    if (filters?.isFeatured) {
      query.andWhere('product.isFeatured = :featured', { featured: true });
    }

    if (filters?.isNew) {
      query.andWhere('product.isNew = :new', { new: true });
    }

    return query.getMany();
  }

  async findById(id: string): Promise<Product | null> {
    return this.productRepository.findOne({
      where: { id },
      relations: { category: true, brand: true, images: true, variants: true, inventory: true, reviews: true },
    });
  }

  async findBySlug(slug: string): Promise<Product | null> {
    return this.productRepository.findOne({
      where: { slug },
      relations: { category: true, brand: true, images: true, variants: true, inventory: true, reviews: true },
    });
  }

  async create(productData: Partial<Product>): Promise<Product> {
    const product = this.productRepository.create(productData);
    return this.productRepository.save(product);
  }

  async update(id: string, productData: Partial<Product>): Promise<Product> {
    await this.productRepository.update(id, productData);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.productRepository.update(id, { isActive: false });
  }

  async getCategories(): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { isActive: true },
      relations: { children: true },
      order: { sortOrder: 'ASC' },
    });
  }

  async getBrands(): Promise<Brand[]> {
    return this.brandRepository.find({ where: { isActive: true } });
  }

  async getFeatured(): Promise<Product[]> {
    return this.productRepository.find({
      where: { isFeatured: true, isActive: true },
      relations: { category: true, images: true },
      take: 10,
    });
  }

  async getNewArrivals(): Promise<Product[]> {
    return this.productRepository.find({
      where: { isNew: true, isActive: true },
      relations: { category: true, images: true },
      order: { createdAt: 'DESC' },
      take: 10,
    });
  }
}
