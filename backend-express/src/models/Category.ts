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
import { Product } from './Product';

@Entity('categories')
@Index(['slug'], { unique: true, where: 'deleted_at IS NULL' })
@Index(['externalId'], { unique: true })
@Index(['isActive'])
@Index(['isFeatured'])
@Index(['sortOrder'])
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Central (Skey ERP) identifier — the link/matching key with the ERP.
  // Nullable: local-only records have no central id; unique when present.
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'external_id' })
  externalId: string | null;

  @Column({ type: 'uuid', nullable: true, name: 'parent_id' })
  parentId: string | null;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'name_ar' })
  nameAr: string | null;

  @Column({ type: 'varchar', length: 100, unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'text', nullable: true, name: 'description_ar' })
  descriptionAr: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  icon: string | null;

  @Column({ type: 'text', nullable: true, name: 'image_url' })
  imageUrl: string | null;

  @Column({ type: 'text', nullable: true, name: 'banner_image_url' })
  bannerImageUrl: string | null;

  @Column({ type: 'varchar', length: 7, nullable: true })
  color: string | null;

  @Column({ type: 'int', default: 0, name: 'sort_order' })
  sortOrder: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'boolean', default: false })
  isFeatured: boolean;

  @Column({ type: 'boolean', default: false, name: 'is_visible_on_home' })
  isVisibleOnHome: boolean;

  @Column({ type: 'int', default: 0, name: 'product_count' })
  productCount: number;

  @Column({ type: 'varchar', length: 200, nullable: true, name: 'meta_title' })
  metaTitle: string | null;

  @Column({ type: 'text', nullable: true, name: 'meta_description' })
  metaDescription: string | null;

  @CreateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true, name: 'deleted_at' })
  deletedAt: Date | null;

  @ManyToOne(() => Category, (category) => category.children)
  @JoinColumn({ name: 'parent_id' })
  parent: Category | null;

  @OneToMany(() => Category, (category) => category.parent)
  children: Category[];

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];
}
