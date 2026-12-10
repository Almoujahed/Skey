import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { Category } from './Category';
import { ProductImage } from './ProductImage';
import { ProductVariant } from './ProductVariant';
import { ProductReview } from './ProductReview';
import { Brand } from './Brand';

@Entity('products')
@Index(['sku'], { unique: true, where: 'deleted_at IS NULL' })
@Index(['barcode'], { unique: true, where: 'deleted_at IS NULL' })
@Index(['slug'], { unique: true, where: 'deleted_at IS NULL' })
@Index(['externalId'], { unique: true })
@Index(['categoryId'])
@Index(['brandId'])
@Index(['isActive'])
@Index(['isFeatured'])
@Index(['isNew'])
@Index(['basePrice'])
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Central (Skey ERP) identifier — the link/matching key with the ERP.
  // Nullable: local-only records have no central id; unique when present.
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'external_id' })
  externalId: string | null;

  @Column({ type: 'varchar', length: 100, unique: true })
  sku: string;

  @Column({ type: 'varchar', length: 100, nullable: true, unique: true })
  barcode: string | null;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'name_ar' })
  nameAr: string | null;

  @Column({ type: 'varchar', length: 255, unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'text', nullable: true, name: 'description_ar' })
  descriptionAr: string | null;

  @Column({ type: 'text', nullable: true, name: 'short_description' })
  shortDescription: string | null;

  @Column({ type: 'text', nullable: true, name: 'short_description_ar' })
  shortDescriptionAr: string | null;

  @Column({ type: 'uuid', name: 'category_id' })
  categoryId: string;

  @Column({ type: 'uuid', nullable: true, name: 'sub_category_id' })
  subCategoryId: string | null;

  @Column({ type: 'uuid', nullable: true, name: 'brand_id' })
  brandId: string | null;

  @Column({ type: 'uuid', nullable: true, name: 'supplier_id' })
  supplierId: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'base_price' })
  basePrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'sale_price' })
  salePrice: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'cost_price' })
  costPrice: number | null;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0.15, name: 'tax_rate' })
  taxRate: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'tax_amount' })
  taxAmount: number;

  @Column({ type: 'decimal', precision: 8, scale: 3, nullable: true })
  weight: number | null;

  @Column({ type: 'varchar', length: 10, default: 'kg', name: 'weight_unit' })
  weightUnit: string;

  @Column({ type: process.env.DB_TYPE === 'sqlite' ? 'simple-json' : 'jsonb', nullable: true })
  dimensions: Record<string, unknown> | null;

  @Column({ type: 'varchar', length: 50 })
  unit: string;

  @Column({ type: 'decimal', precision: 10, scale: 3, default: 1, name: 'unit_quantity' })
  unitQuantity: number;

  @Column({ type: 'int', default: 1, name: 'min_order_quantity' })
  minOrderQuantity: number;

  @Column({ type: 'int', default: 100, name: 'max_order_quantity' })
  maxOrderQuantity: number;

  @Column({ type: 'int', default: 0, name: 'stock_quantity' })
  stockQuantity: number;

  @Column({ name: 'price_version', type: 'varchar', length: 64, nullable: true })
  priceVersion?: string | null

  @Column({ type: 'int', default: 10, name: 'low_stock_threshold' })
  lowStockThreshold: number;

  @Column({ type: 'boolean', default: true, name: 'is_in_stock' })
  isInStock: boolean;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'boolean', default: false })
  isFeatured: boolean;

  @Column({ type: 'boolean', default: false })
  isNew: boolean;

  @Column({ type: 'boolean', default: false })
  isOrganic: boolean;

  @Column({ type: 'boolean', default: false })
  isVegetarian: boolean;

  @Column({ type: 'boolean', default: false })
  isGlutenFree: boolean;

  @Column({ type: 'text', array: true, nullable: true })
  allergens: string[] | null;

  @Column({ type: 'text', nullable: true })
  ingredients: string | null;

  @Column({ type: 'text', nullable: true, name: 'ingredients_ar' })
  ingredientsAr: string | null;

  @Column({ type: process.env.DB_TYPE === 'sqlite' ? 'simple-json' : 'jsonb', nullable: true, name: 'nutrition_facts' })
  nutritionFacts: Record<string, unknown> | null;

  @Column({ type: 'text', nullable: true, name: 'storage_instructions' })
  storageInstructions: string | null;

  @Column({ type: 'text', nullable: true, name: 'storage_instructions_ar' })
  storageInstructionsAr: string | null;

  @Column({ type: 'int', nullable: true, name: 'shelf_life_days' })
  shelfLifeDays: number | null;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'origin_country' })
  originCountry: string | null;

  @Column({ type: 'text', array: true, nullable: true })
  tags: string[] | null;

  @Column({ type: 'varchar', length: 200, nullable: true, name: 'meta_title' })
  metaTitle: string | null;

  @Column({ type: 'text', nullable: true, name: 'meta_description' })
  metaDescription: string | null;

  @Column({ type: 'decimal', precision: 2, scale: 1, default: 0, name: 'average_rating' })
  averageRating: number;

  @Column({ type: 'int', default: 0, name: 'review_count' })
  reviewCount: number;

  @Column({ type: 'int', default: 0, name: 'total_sold' })
  totalSold: number;

  @Column({ type: 'int', default: 0, name: 'view_count' })
  viewCount: number;

  @Column({ type: 'int', default: 0, name: 'search_count' })
  searchCount: number;

  @Column({ type: process.env.DB_TYPE === 'sqlite' ? 'simple-json' : 'jsonb', nullable: true })
  metadata: Record<string, unknown> | null;

  @CreateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true, name: 'deleted_at' })
  deletedAt: Date | null;

  @ManyToOne(() => Category, (category) => category.products)
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @ManyToOne(() => Brand, (brand) => brand.products, { nullable: true })
  @JoinColumn({ name: 'brand_id' })
  brand: Brand | null;

  @OneToMany(() => ProductImage, (image) => image.product)
  images: ProductImage[];

  @OneToMany(() => ProductVariant, (variant) => variant.product)
  variants: ProductVariant[];

  @OneToMany(() => ProductReview, (review) => review.product)
  reviews: ProductReview[];
}
