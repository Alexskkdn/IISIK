import { getRedisClient, isRedisConnected } from './redis';
import { logError } from './logger';

const CACHE_TTL = 60; // seconds

export async function cacheGet<T>(key: string): Promise<T | null> {
  if (!isRedisConnected()) return null;
  const client = await getRedisClient();
  if (!client) return null;
  try {
    const raw = await client.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch (err) {
    logError('cache get failed', { key, error: (err as Error).message });
    return null;
  }
}

export async function cacheSet<T>(key: string, value: T, ttl: number = CACHE_TTL): Promise<void> {
  if (!isRedisConnected()) return;
  const client = await getRedisClient();
  if (!client) return;
  try {
    await client.set(key, JSON.stringify(value), { EX: ttl });
  } catch (err) {
    logError('cache set failed', { key, error: (err as Error).message });
  }
}

export async function cacheDel(key: string): Promise<void> {
  if (!isRedisConnected()) return;
  const client = await getRedisClient();
  if (!client) return;
  try {
    await client.del(key);
  } catch (err) {
    logError('cache del failed', { key, error: (err as Error).message });
  }
}

export async function cacheDelPattern(pattern: string): Promise<void> {
  if (!isRedisConnected()) return;
  const client = await getRedisClient();
  if (!client) return;
  try {
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(keys);
    }
  } catch (err) {
    logError('cache del pattern failed', { pattern, error: (err as Error).message });
  }
}

export async function withCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl: number = CACHE_TTL,
): Promise<T> {
  const cached = await cacheGet<T>(key);
  if (cached != null) return cached;
  const value = await fetcher();
  await cacheSet(key, value, ttl);
  return value;
}
