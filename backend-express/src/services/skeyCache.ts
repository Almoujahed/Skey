import { cache } from '../config/redis';

/**
 * SkeyCache provides safe, Redis-backed caching for Skey master data reads.
 *
 * - Falls back to executing the fetcher directly if Redis is unavailable.
 * - Highly dynamic data (stock, price) uses short TTLs or no caching.
 * - Static/cheap data (categories, product details) uses longer TTLs.
 */
export const SKEY_CACHE_TTL = {
  categories: 300,        // 5 minutes
  productCategories: 300,
  productsList: 60,     // 1 minute
  productDetails: 120,    // 2 minutes
  searchResults: 30,      // 30 seconds
  customer: 300,          // 5 minutes
  customersList: 120,     // 2 minutes
  price: 5,               // 5 seconds
  stock: 5,               // 5 seconds
  inventory: 10,          // 10 seconds
  shippingCompanies: 120, // 2 minutes
  warehouses: 120,        // 2 minutes
  warehouseStock: 10,     // 10 seconds
};

function buildKey(prefix: string, ...parts: (string | number | undefined)[]): string {
  return `skey:${prefix}:${parts.filter((p) => p !== undefined).join(':')}`;
}

export async function getOrFetch<T>(
  prefix: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>,
  ...keyParts: (string | number | undefined)[]
): Promise<T> {
  const key = buildKey(prefix, ...keyParts);

  try {
    const cached = await cache.get<T>(key);
    if (cached) {
      return cached;
    }
  } catch (err) {
    // Redis unavailable / misconfigured -> fetch directly
    console.warn('SkeyCache read failed, falling back to fetcher:', (err as Error).message);
  }

  const value = await fetcher();

  try {
    if (ttlSeconds > 0) {
      await cache.set(key, value, ttlSeconds);
    }
  } catch (err) {
    console.warn('SkeyCache write failed:', (err as Error).message);
  }

  return value;
}

export async function invalidate(prefix: string, ...keyParts: (string | number | undefined)[]): Promise<void> {
  const key = buildKey(prefix, ...keyParts);
  try {
    await cache.del(key);
  } catch (err) {
    console.warn('SkeyCache invalidation failed:', (err as Error).message);
  }
}

export async function invalidatePattern(pattern: string): Promise<void> {
  try {
    await cache.delPattern(`skey:${pattern}`);
  } catch (err) {
    console.warn('SkeyCache pattern invalidation failed:', (err as Error).message);
  }
}
