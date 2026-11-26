import type { DataSource } from 'typeorm';
import type {
  SkeyCategory,
  SkeyCustomer,
  SkeyInventoryItem,
  SkeyProduct,
  SkeyProductFilter,
} from '../../types/skey';

export interface ISkeyCategoryRepository {
  findAll(activeOnly?: boolean): Promise<SkeyCategory[]>;
  findBySlug(slug: string): Promise<SkeyCategory | null>;
  findById(id: string): Promise<SkeyCategory | null>;
}

export interface ISkeyProductRepository {
  findAll(filter: SkeyProductFilter): Promise<{ items: SkeyProduct[]; total: number }>;
  findBySlug(slug: string): Promise<SkeyProduct | null>;
  findById(id: string): Promise<SkeyProduct | null>;
}

export interface ISkeyCustomerRepository {
  findAll(): Promise<SkeyCustomer[]>;
  findById(id: string): Promise<SkeyCustomer | null>;
  createCustomer(data: Partial<SkeyCustomer>): Promise<SkeyCustomer>;
}

export interface ISkeyInventoryRepository {
  findAll(): Promise<SkeyInventoryItem[]>;
  findByProductId(productId: string): Promise<SkeyInventoryItem[]>;
}

export interface SkeyRepositoryFactory {
  createCategoryRepository(dataSource: DataSource): ISkeyCategoryRepository;
  createProductRepository(dataSource: DataSource): ISkeyProductRepository;
  createCustomerRepository(dataSource: DataSource): ISkeyCustomerRepository;
  createInventoryRepository(dataSource: DataSource): ISkeyInventoryRepository;
}
