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
import { Order } from './Order';

export type PaymentMethod = 'cod' | 'bank_transfer' | 'card' | 'wallet';
export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'under_review'
  | 'paid'
  | 'rejected'
  | 'failed'
  | 'cancelled'
  | 'refunded';

/**
 * Unified payment ledger — one row per payment attempt. An order may hold
 * several rows (a failed/rejected attempt stays for audit; a retry is a new
 * row with a new reference code).
 *
 * Invariants enforced by PaymentService (not by the entity):
 * - Delivery NEVER marks a payment paid.
 * - A receipt image alone NEVER marks a bank transfer paid — only an
 *   authorized approval after reconciliation does.
 * - Every mutation appends a payment_audit row.
 */
@Entity('payments')
@Index(['orderId'])
@Index(['status'])
@Index(['method'])
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'order_id', type: 'uuid' })
  orderId!: string;

  @ManyToOne(() => Order, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order!: Order;

  @Column({ type: 'varchar', length: 30 })
  method!: PaymentMethod;

  @Column({
    type: process.env.DB_TYPE === 'sqlite' ? 'simple-enum' : 'enum',
    enum: ['pending', 'processing', 'under_review', 'paid', 'rejected', 'failed', 'cancelled', 'refunded'],
    default: 'pending',
  })
  status!: PaymentStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount!: number;

  @Column({ type: 'varchar', length: 8, default: 'YER' })
  currency!: string;

  /** Human-facing unique reference (bank transfer instructions). */
  @Column({ name: 'reference_code', type: 'varchar', length: 40, nullable: true })
  referenceCode!: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  provider!: string | null;

  @Column({ name: 'provider_ref', type: 'varchar', length: 120, nullable: true })
  providerRef!: string | null;

  @Column({ name: 'idempotency_key', type: 'varchar', length: 120, nullable: true, unique: true })
  idempotencyKey!: string | null;

  @Column({ name: 'failure_reason', type: 'text', nullable: true })
  failureReason!: string | null;

  /** Collector (COD) or approving admin (bank transfer) user id. */
  @Column({ name: 'verified_by', type: 'uuid', nullable: true })
  verifiedBy!: string | null;

  @Column({ name: 'verified_at', type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true })
  verifiedAt!: Date | null;

  /** JSON snapshot of transitions (redundant with payment_audit; kept for cheap reads). */
  @Column({ name: 'status_history', type: 'text', nullable: true })
  statusHistory!: string | null;

  /** JSON: bank details, receipt URLs, webhook payloads. */
  @Column({ type: 'text', nullable: true })
  metadata!: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt!: Date | null;
}
