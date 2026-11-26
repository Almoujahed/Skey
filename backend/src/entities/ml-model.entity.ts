import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('ml_models')
export class MlModel {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ name: 'model_type' })
  modelType: string;

  @Column()
  version: string;

  @Column({ nullable: true })
  algorithm: string;

  @Column({ type: 'jsonb', nullable: true })
  hyperparameters: Record<string, any>;

  @Column({ type: 'jsonb', nullable: true })
  metrics: Record<string, any>;

  @Column({ name: 'model_path', nullable: true })
  modelPath: string;

  @Column({ name: 'is_active', default: false })
  isActive: boolean;

  @Column({ name: 'trained_at', nullable: true })
  trainedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
