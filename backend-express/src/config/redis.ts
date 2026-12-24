import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
  password: process.env.REDIS_PASSWORD || undefined,
  db: parseInt(process.env.REDIS_DB || '0', 10),
  maxRetriesPerRequest: 0,
  enableReadyCheck: false,
  connectTimeout: 1000,
  commandTimeout: 1000,
  enableOfflineQueue: false,
  lazyConnect: true,
  retryStrategy: () => null,
  reconnectOnError: () => false,
};

export const redis = new Redis(redisConfig);

export const redisPub = new Redis(redisConfig);
export const redisSub = new Redis(redisConfig);

redis.on('connect', () => {
  console.log('✅ Redis connected');
});

redis.on('error', (err) => {
  console.error('❌ Redis error:', err);
});

// Cache-key namespace isolation. Redis is shared across deployments, so an
// isolated deployment (the demo preview) MUST NOT read or invalidate another
// environment's cached entries. Explicit CACHE_KEY_PREFIX wins; otherwise a
// non-public DB_SCHEMA derives a mandatory per-schema prefix. Production
// (no vars) keeps unprefixed keys — behavior unchanged.
const cacheKeyPrefix: string =
  process.env.CACHE_KEY_PREFIX ??
  (process.env.DB_SCHEMA && process.env.DB_SCHEMA !== 'public' ? `${process.env.DB_SCHEMA}:` : '');

const withPrefix = (key: string): string => `${cacheKeyPrefix}${key}`;

export const cache = {
  async get<T>(key: string): Promise<T | null> {
    const value = await redis.get(withPrefix(key));
    return value ? JSON.parse(value) : null;
  },

  async set(key: string, value: unknown, ttlSeconds: number = 3600): Promise<void> {
    await redis.setex(withPrefix(key), ttlSeconds, JSON.stringify(value));
  },

  async del(key: string): Promise<void> {
    await redis.del(withPrefix(key));
  },

  async delPattern(pattern: string): Promise<void> {
    const keys = await redis.keys(withPrefix(pattern));
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  },

  async exists(key: string): Promise<boolean> {
    const result = await redis.exists(withPrefix(key));
    return result === 1;
  },
};

export default redis;
