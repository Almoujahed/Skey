import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  Index,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import { UserRole } from './UserRole';
import { UserAddress } from './UserAddress';
import { UserPaymentMethod } from './UserPaymentMethod';
import { RefreshToken } from './RefreshToken';
import { ShoppingCart } from './ShoppingCart';
import { Order } from './Order';
import { Wallet } from './Wallet';
import { Notification } from './Notification';
import { ProductReview } from './ProductReview';
import { hashPassword } from '../utils/helpers';

@Entity('users')
@Index(['email'], { unique: true, where: 'deleted_at IS NULL' })
@Index(['phone'], { unique: true, where: 'deleted_at IS NULL' })
@Index(['isActive'])
@Index(['createdAt'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 20, nullable: true, unique: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 255, name: 'password_hash' })
  passwordHash: string;

  @Column({ type: 'varchar', length: 100 })
  firstName: string;

  @Column({ type: 'varchar', length: 100 })
  lastName: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  displayName: string | null;

  @Column({ type: 'text', nullable: true, name: 'avatar_url' })
  avatarUrl: string | null;

  @Column({ type: 'date', nullable: true })
  dateOfBirth: Date | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  gender: string | null;

  @Column({ type: 'boolean', default: false, name: 'is_email_verified' })
  isEmailVerified: boolean;

  @Column({ type: 'boolean', default: false, name: 'is_phone_verified' })
  isPhoneVerified: boolean;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'boolean', default: false })
  isVerified: boolean;

  @Column({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true, name: 'last_login_at' })
  lastLoginAt: Date | null;

  @Column({ type: 'int', default: 0, name: 'login_count' })
  loginCount: number;

  @Column({ type: 'int', default: 0, name: 'failed_login_attempts' })
  failedLoginAttempts: number;

  @Column({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true, name: 'locked_until' })
  lockedUntil: Date | null;

  @Column({ type: 'varchar', length: 5, default: 'ar' })
  preferredLanguage: string;

  @Column({ type: 'varchar', length: 3, default: 'ETB' })
  preferredCurrency: string;

  @Column({ type: 'varchar', length: 50, default: 'Africa/Addis_Ababa' })
  timezone: string;

  @Column({ type: process.env.DB_TYPE === 'sqlite' ? 'simple-json' : 'jsonb', nullable: true })
  metadata: Record<string, unknown> | null;

  @CreateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true, name: 'deleted_at' })
  deletedAt: Date | null;

  // Relations
  @OneToMany(() => UserRole, (userRole) => userRole.user)
  userRoles: UserRole[];

  @OneToMany(() => UserAddress, (address) => address.user)
  addresses: UserAddress[];

  @OneToMany(() => UserPaymentMethod, (paymentMethod) => paymentMethod.user)
  paymentMethods: UserPaymentMethod[];

  @OneToMany(() => RefreshToken, (token) => token.user)
  refreshTokens: RefreshToken[];

  @OneToMany(() => ShoppingCart, (cart) => cart.user)
  carts: ShoppingCart[];

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];

  @OneToMany(() => Wallet, (wallet) => wallet.user)
  wallets: Wallet[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];

  @OneToMany(() => ProductReview, (review) => review.user)
  reviews: ProductReview[];

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (this.passwordHash && !this.passwordHash.startsWith('$2')) {
      this.passwordHash = await hashPassword(this.passwordHash);
    }
  }

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  get avatar(): string | null {
    return this.avatarUrl;
  }

  get role(): string {
    return this.userRoles?.[0]?.role?.name || 'customer';
  }
}
