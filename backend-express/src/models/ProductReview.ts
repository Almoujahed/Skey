import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Product } from './Product';
import { User } from './User';

@Entity('product_reviews')
@Index(['productId'])
@Index(['userId'])
@Index(['rating'])
@Index(['isApproved'])
export class ProductReview {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'product_id' })
  productId: string;

  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  @Column({ type: 'uuid', nullable: true, name: 'order_id' })
  orderId: string | null;

  @Column({ type: 'uuid', nullable: true, name: 'order_item_id' })
  orderItemId: string | null;

  @Column({ type: 'int', nullable: false })
  rating: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  title: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'title_ar' })
  titleAr: string | null;

  @Column({ type: 'text', nullable: true })
  content: string | null;

  @Column({ type: 'text', nullable: true, name: 'content_ar' })
  contentAr: string | null;

  @Column({ type: 'text', nullable: true })
  pros: string | null;

  @Column({ type: 'text', nullable: true })
  cons: string | null;

  @Column({ type: 'boolean', default: false, name: 'is_verified_purchase' })
  isVerifiedPurchase: boolean;

  @Column({ type: 'boolean', default: false, name: 'is_approved' })
  isApproved: boolean;

  @Column({ type: 'boolean', default: false, name: 'is_featured' })
  isFeatured: boolean;

  @Column({ type: 'int', default: 0, name: 'helpful_count' })
  helpfulCount: number;

  @Column({ type: 'int', default: 0, name: 'unhelpful_count' })
  unhelpfulCount: number;

  @Column({ type: 'text', array: true, nullable: true })
  images: string[] | null;

  @CreateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true, name: 'deleted_at' })
  deletedAt: Date | null;

  @ManyToOne(() => Product, (product) => product.reviews)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ManyToOne(() => User, (user) => user.reviews)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
