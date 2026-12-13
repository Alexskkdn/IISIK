import { createClient, RedisClientType } from 'redis';
import { env } from '../config/env';

let client: RedisClientType | null = null;
let connected = false;
let connectPromise: Promise<RedisClientType | null> | null = null;

export async function getRedisClient(): Promise<RedisClientType | null> {
  if (env.redisEnabled === 'false') return null;
  if (client?.isReady) return client;
  if (connectPromise) return connectPromise;

  try {
    client ??= createClient({ url: env.redisUrl, socket: { connectTimeout: 1500 } });
    client.on('error', () => { connected = false; });
    client.on('ready', () => { connected = true; });
    if (client.isOpen) {
      for (let attempt = 0; attempt < 40 && !client.isReady; attempt++) await new Promise((resolve) => setTimeout(resolve, 50));
      connected = client.isReady;
      return client;
    } // Redis is reconnecting; wait briefly for readiness before returning.
    const target = client;
    connectPromise = target.connect().then(() => {
      connected = target.isReady;
      return target;
    }).catch((error) => {
      connected = false;
      client = null;
      console.error('[redis] connection failed:', (error as Error).message);
      return null;
    }).finally(() => { connectPromise = null; });
    return await connectPromise;
  } catch (error) {
    connected = false;
    client = null;
    connectPromise = null;
    console.error('[redis] client creation failed:', (error as Error).message);
    return null;
  }
}

export function isRedisConnected(): boolean { return connected; }
export const SESSION_TTL = env.jwtExpiresIn;

export const cacheKey = {
  user: (id: number) => `cache:user:${id}`,
  client: (id: number) => `cache:client:${id}`,
  offer: (id: number) => `cache:offer:${id}`,
  campaignStats: (id: number) => `cache:campaign_stats:${id}`,
  productStats: (id: number) => `cache:product_stats:${id}`,
  campaign: (id: number) => `cache:campaign:${id}`,
};
