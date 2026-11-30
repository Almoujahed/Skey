import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  Index,
} from 'typeorm';
import { Product } from './Product';

@Entity('brands')
@Index(['slug'], { unique: true, where: 'deleted_at IS NULL' })
@Index(['externalId'], { unique: true })
@Index(['isActive'])
@Index(['isFeatured'])
export class Brand {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Central (Skey ERP) identifier — the link/matching key with the ERP.
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'external_id' })
  externalId: string | null;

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

  @Column({ type: 'text', nullable: true, name: 'logo_url' })
  logoUrl: string | null;

  @Column({ type: 'text', nullable: true, name: 'website_url' })
  websiteUrl: string | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'boolean', default: false })
  isFeatured: boolean;

  @Column({ type: 'int', default: 0, name: 'product_count' })
  productCount: number;

  @CreateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true, name: 'deleted_at' })
  deletedAt: Date | null;

  @ManyToOne(() => Product, (product) => product.brand)
  products: Product[];
}
