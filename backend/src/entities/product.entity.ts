import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { Category } from './category.entity';
import { Brand } from './brand.entity';
import { ProductImage } from './product-image.entity';
import { ProductVariant } from './product-variant.entity';
import { ProductInventory } from './product-inventory.entity';
import { ProductReview } from './product-review.entity';

@Entity('products')
@Index(['categoryId'])
@Index(['brandId'])
@Index(['isActive'])
@Index(['isFeatured'])
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 100 })
  sku: string;

  @Column({ length: 255 })
  name: string;

  @Column({ name: 'name_ar', nullable: true, length: 255 })
  nameAr: string;

  @Column({ unique: true, length: 255 })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'description_ar', type: 'text', nullable: true })
  descriptionAr: string;

  @Column({ name: 'short_description', nullable: true })
  shortDescription: string;

  @ManyToOne(() => Category, category => category.products)
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @Column({ name: 'category_id' })
  categoryId: string;

  @ManyToOne(() => Brand, brand => brand.products, { nullable: true })
  @JoinColumn({ name: 'brand_id' })
  brand: Brand;

  @Column({ name: 'brand_id', nullable: true })
  brandId: string;

  @Column({ name: 'base_price', type: 'decimal', precision: 12, scale: 2 })
  basePrice: number;

  @Column({ name: 'sale_price', type: 'decimal', precision: 12, scale: 2, nullable: true })
  salePrice: number;

  @Column({ name: 'cost_price', type: 'decimal', precision: 12, scale: 2, nullable: true })
  costPrice: number;

  @Column({ name: 'tax_rate', type: 'decimal', precision: 5, scale: 2, default: 15.00 })
  taxRate: number;

  @Column({ name: 'weight_kg', type: 'decimal', precision: 8, scale: 3, nullable: true })
  weightKg: number;

  @Column({ default: 'piece' })
  unit: string;

  @Column({ name: 'min_order_quantity', default: 1 })
  minOrderQuantity: number;

  @Column({ name: 'max_order_quantity', default: 100 })
  maxOrderQuantity: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'is_featured', default: false })
  isFeatured: boolean;

  @Column({ name: 'is_new', default: false })
  isNew: boolean;

  @Column({ name: 'is_organic', default: false })
  isOrganic: boolean;

  @Column({ type: 'simple-array', nullable: true })
  tags: string[];

  @Column({ type: 'jsonb', nullable: true })
  nutritionInfo: Record<string, any>;

  @Column({ type: 'simple-array', nullable: true })
  allergens: string[];

  @Column({ name: 'storage_instructions', nullable: true })
  storageInstructions: string;

  @Column({ name: 'shelf_life_days', nullable: true })
  shelfLifeDays: number;

  @Column({ nullable: true })
  barcode: string;

  @Column({ name: 'meta_title', nullable: true })
  metaTitle: string;

  @Column({ name: 'meta_description', nullable: true })
  metaDescription: string;

  @Column({ type: 'decimal', precision: 2, scale: 1, default: 0 })
  rating: number;

  @Column({ name: 'review_count', default: 0 })
  reviewCount: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => ProductImage, image => image.product)
  images: ProductImage[];

  @OneToMany(() => ProductVariant, variant => variant.product)
  variants: ProductVariant[];

  @OneToMany(() => ProductInventory, inventory => inventory.product)
  inventory: ProductInventory[];

  @OneToMany(() => ProductReview, review => review.product)
  reviews: ProductReview[];
}
