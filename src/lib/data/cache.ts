export type MarketplaceCacheKey =
  | "taxonomies"
  | "approved_properties"
  | "published_blogs";

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const g = globalThis as typeof globalThis & {
  __forValueCache?: Map<MarketplaceCacheKey, CacheEntry<unknown>>;
  __forInflightCache?: Map<MarketplaceCacheKey, Promise<unknown>>;
};

const valueCache =
  g.__forValueCache ??
  (g.__forValueCache = new Map<MarketplaceCacheKey, CacheEntry<unknown>>());
const inflight =
  g.__forInflightCache ??
  (g.__forInflightCache = new Map<MarketplaceCacheKey, Promise<unknown>>());

export async function getOrLoadCached<T extends { fromDatabase: boolean }>(
  key: MarketplaceCacheKey,
  loader: () => Promise<T>,
  options: { liveTtlMs?: number; fallbackTtlMs?: number } = {}
): Promise<T> {
  const now = Date.now();
  const cached = valueCache.get(key) as CacheEntry<T> | undefined;
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const pending = inflight.get(key) as Promise<T> | undefined;
  if (pending) {
    return pending;
  }

  const promise = loader()
    .then((result) => {
      const ttl = result.fromDatabase
        ? options.liveTtlMs ?? 30_000
        : options.fallbackTtlMs ?? 15_000;
      valueCache.set(key, {
        value: result,
        expiresAt: Date.now() + ttl,
      });
      return result;
    })
    .finally(() => {
      inflight.delete(key);
    });

  inflight.set(key, promise);
  return promise;
}

export function invalidateMarketplaceCache(key?: MarketplaceCacheKey) {
  if (key) {
    valueCache.delete(key);
    return;
  }
  valueCache.clear();
}
