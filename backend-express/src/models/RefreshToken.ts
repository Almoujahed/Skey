import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './User';

@Entity('refresh_tokens')
@Index(['userId'])
@Index(['tokenHash'], { unique: true })
export class RefreshToken {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  // Stored as a SHA-256 hash of the refresh JWT (see hashToken in utils/helpers,
  // applied in AuthService on save and lookup). text type retained: legacy rows
  // hold raw JWTs, which routinely exceed varchar(255).
  @Column({ type: 'text', unique: true, name: 'token_hash' })
  tokenHash: string;

  @Column({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'expires_at' })
  expiresAt: Date;

  @Column({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true, name: 'revoked_at' })
  revokedAt: Date | null;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'revoked_reason' })
  revokedReason: string | null;

  @Column({ type: process.env.DB_TYPE === 'sqlite' ? 'varchar' : 'inet', nullable: true, name: 'ip_address' })
  ipAddress: string | null;

  @Column({ type: 'text', nullable: true, name: 'user_agent' })
  userAgent: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'device_id' })
  deviceId: string | null;

  @CreateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.refreshTokens)
  @JoinColumn({ name: 'user_id' })
  user: User;

  get isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  get isRevoked(): boolean {
    return this.revokedAt !== null;
  }

  get isValid(): boolean {
    return !this.isExpired && !this.isRevoked;
  }
}
