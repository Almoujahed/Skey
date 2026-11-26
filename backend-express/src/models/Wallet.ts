import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn,
  ManyToOne, JoinColumn, OneToMany, Index
} from 'typeorm'
import { User } from './User'
import { WalletTransaction } from './WalletTransaction'

@Entity('wallets')
@Index(['userId'], { unique: true })
export class Wallet {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId!: string

  @ManyToOne(() => User, (user) => user.wallets, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  balance!: number

  @Column({ type: 'varchar', length: 10, default: 'USD' })
  currency!: string

  @Column({ type: 'boolean', default: true })
  isActive!: boolean

  @OneToMany(() => WalletTransaction, (tx) => tx.wallet, { cascade: true })
  transactions!: WalletTransaction[]

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date
}
