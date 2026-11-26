import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('user_payment_methods')
export class UserPaymentMethod {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, user => user.paymentMethods)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'payment_type' })
  paymentType: string;

  @Column()
  provider: string;

  @Column()
  token: string;

  @Column({ name: 'last_four', nullable: true })
  lastFour: string;

  @Column({ name: 'expiry_month', nullable: true })
  expiryMonth: string;

  @Column({ name: 'expiry_year', nullable: true })
  expiryYear: string;

  @Column({ name: 'card_brand', nullable: true })
  cardBrand: string;

  @Column({ name: 'is_default', default: false })
  isDefault: boolean;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
