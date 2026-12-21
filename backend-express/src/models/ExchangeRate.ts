import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('exchange_rates')
@Index(['baseCurrency', 'quoteCurrency'], { unique: true })
export class ExchangeRate {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'base_currency', type: 'varchar', length: 8 })
  baseCurrency!: string;

  @Column({ name: 'quote_currency', type: 'varchar', length: 8 })
  quoteCurrency!: string;

  @Column({ type: 'decimal', precision: 20, scale: 8 })
  rate!: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ name: 'created_by', type: 'varchar', nullable: true })
  createdBy?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
