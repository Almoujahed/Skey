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
import { User } from './User';

export type MerchantStoreStatus = 'active' | 'trial' | 'suspended';

@Entity('merchant_stores')
@Index(['subdomain'], { unique: true, where: 'deleted_at IS NULL' })
@Index(['partnerEmail'], { unique: true, where: 'deleted_at IS NULL' })
export class MerchantStore {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', unique: true, name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'varchar', length: 150, name: 'store_name' })
  storeName: string;

  @Column({ type: 'varchar', length: 63, unique: true })
  subdomain: string;

  @Column({ type: 'varchar', length: 255, unique: true, name: 'partner_email' })
  partnerEmail: string;

  @Column({
    type: process.env.DB_TYPE === 'sqlite' ? 'simple-enum' : 'enum',
    enum: ['active', 'trial', 'suspended'],
    default: 'active',
  })
  status: MerchantStoreStatus;

  @CreateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true, name: 'deleted_at' })
  deletedAt: Date | null;
}
