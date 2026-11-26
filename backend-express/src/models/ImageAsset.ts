import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Index,
} from 'typeorm';

@Entity('image_assets')
@Index(['hash'], { unique: true })
@Index(['provider'])
export class ImageAsset {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  hash: string;

  @Column({ type: 'varchar', length: 255, name: 'original_name' })
  originalName: string;

  @Column({ type: 'varchar', length: 100, name: 'mime_type' })
  mimeType: string;

  @Column({ type: 'int', name: 'size_bytes' })
  sizeBytes: number;

  @Column({ type: 'int', nullable: true })
  width: number | null;

  @Column({ type: 'int', nullable: true })
  height: number | null;

  @Column({ type: 'varchar', length: 50 })
  provider: string;

  @Column({ type: 'text', name: 'primary_url' })
  primaryUrl: string;

  @Column({ type: 'text', name: 'thumbnail_url', nullable: true })
  thumbnailUrl: string | null;

  @Column({ type: 'text', name: 'medium_url', nullable: true })
  mediumUrl: string | null;

  @Column({ type: 'text', name: 'large_url', nullable: true })
  largeUrl: string | null;

  @Column({ type: 'varchar', length: 20, default: 'webp', name: 'image_format' })
  imageFormat: string;

  @Column({ type: process.env.DB_TYPE === 'sqlite' ? 'simple-json' : 'jsonb', nullable: true })
  metadata: Record<string, unknown> | null;

  @Column({ type: 'int', default: 0, name: 'usage_count' })
  usageCount: number;

  @CreateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true, name: 'deleted_at' })
  deletedAt: Date | null;
}
