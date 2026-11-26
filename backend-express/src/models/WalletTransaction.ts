import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn, Index
} from 'typeorm'
import { Wallet } from './Wallet'

export type TransactionType = 'credit' | 'debit'
export type TransactionStatus = 'completed' | 'pending' | 'failed'

@Entity('wallet_transactions')
@Index(['walletId'])
@Index(['createdAt'])
export class WalletTransaction {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ name: 'wallet_id', type: 'uuid' })
  walletId!: string

  @ManyToOne(() => Wallet, (wallet) => wallet.transactions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'wallet_id' })
  wallet!: Wallet

  @Column({
    type: process.env.DB_TYPE === 'sqlite' ? 'simple-enum' : 'enum',
    enum: ['credit', 'debit'],
  })
  type!: TransactionType

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount!: number

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  balance!: number

  @Column({ type: 'varchar', length: 100 })
  description!: string

  @Column({ type: 'varchar', length: 50, nullable: true })
  reference?: string

  @Column({ type: 'varchar', length: 100, nullable: true })
  source?: string

  @Column({
    type: process.env.DB_TYPE === 'sqlite' ? 'simple-enum' : 'enum',
    enum: ['completed', 'pending', 'failed'],
    default: 'completed'
  })
  status!: TransactionStatus

  @Column({ name: 'order_id', type: 'uuid', nullable: true })
  orderId?: string

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date
}
