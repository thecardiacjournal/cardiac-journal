export interface RateLimitOptions {
  /** Maximum requests allowed within the window */
  limit: number;
  /** Window duration in milliseconds */
  windowMs: number;
  /** Maximum tracked keys to prevent unbounded memory growth */
  maxEntries?: number;
}

export interface TieredRateLimitOptions {
  /** Short-window burst guard (smooths micro-bursts & aggressive scripts) */
  burst?: RateLimitOptions;
  /** Primary sustained per-client window */
  sustained: RateLimitOptions;
  /** Optional isolate-wide load-shedding ceiling across all clients combined */
  global?: RateLimitOptions;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSec: number;
  /** Unix epoch timestamp (seconds) when the limiting window resets */
  resetAtSec: number;
  /** Which layer rejected the request (useful for observability & headers) */
  scope?: "burst" | "sustained" | "global";
}

interface Bucket {
  count: number;
  resetAt: number;
}

export interface RateLimiter {
  check(key: string, now?: number): RateLimitResult;
  reset(): void;
}

export interface GlobalCooldown {
  /** Returns true once per `cooldownMs` per key (prevents global cache stampedes). */
  tryAcquire(key?: string, now?: number): { allowed: boolean; retryAfterSec: number };
  reset(): void;
}

export interface SingleflightCacheOptions {
  /** Cache entry lifetime in milliseconds */
  ttlMs: number;
  /** Maximum number of cached entries kept in memory */
  maxEntries?: number;
  /** Optional negative/skip predicate — return false to avoid caching a value */
  shouldCache?: (value: unknown) => boolean;
}

export interface SingleflightCache<T> {
  /**
   * Returns a cached value if fresh, coalesces concurrent identical callers onto
   * a single in-flight Promise, or invokes `loader` once and caches the result.
   */
  getOrLoad(key: string, loader: () => Promise<T>, now?: number): Promise<T>;
  clear(): void;
  size(): number;
}

function sweepAndCap<V>(
  map: Map<string, V>,
  maxEntries: number,
  isExpired: (value: V) => boolean
): void {
  if (map.size < maxEntries) return;

  for (const [k, v] of map) {
    if (isExpired(v)) map.delete(k);
  }
  while (map.size >= maxEntries) {
    const oldest = map.keys().next().value;
    if (oldest === undefined) break;
    map.delete(oldest);
  }
}

/**
 * Lightweight zero-dependency sliding-window rate limiter for API routes.
 * Note: In multi-instance serverless deployments each isolate maintains its own
 * bounded bucket. Pair with CDN `s-maxage`, Next.js `use cache`, singleflight
 * coalescing, and global cooldowns so upstream quotas remain protected even
 * under 100k concurrent users.
 */
export function createRateLimiter(options: RateLimitOptions): RateLimiter {
  const { limit, windowMs, maxEntries = 10_000 } = options;
  const buckets = new Map<string, Bucket>();

  return {
    check(key: string, now = Date.now()): RateLimitResult {
      const existing = buckets.get(key);
      if (!existing || existing.resetAt <= now) {
        if (!existing) {
          sweepAndCap(buckets, maxEntries, (b) => b.resetAt <= now);
        } else {
          // Move refreshed entry to end for approximate LRU ordering
          buckets.delete(key);
        }
        const resetAt = now + windowMs;
        buckets.set(key, { count: 1, resetAt });
        return {
          allowed: true,
          limit,
          remaining: Math.max(0, limit - 1),
          retryAfterSec: 0,
          resetAtSec: Math.ceil(resetAt / 1000),
        };
      }

      if (existing.count >= limit) {
        return {
          allowed: false,
          limit,
          remaining: 0,
          retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
          resetAtSec: Math.ceil(existing.resetAt / 1000),
          scope: "sustained",
        };
      }

      existing.count += 1;
      return {
        allowed: true,
        limit,
        remaining: Math.max(0, limit - existing.count),
        retryAfterSec: 0,
        resetAtSec: Math.ceil(existing.resetAt / 1000),
      };
    },
    reset() {
      buckets.clear();
    },
  };
}

/**
 * Dual-tier per-client limiter (optional burst + sustained) with an optional
 * isolate-wide global circuit breaker to shed excess traffic during spikes.
 */
export function createTieredRateLimiter(
  options: TieredRateLimitOptions
): RateLimiter {
  const burstLimiter = options.burst ? createRateLimiter(options.burst) : null;
  const sustainedLimiter = createRateLimiter(options.sustained);
  const globalLimiter = options.global
    ? createRateLimiter({ ...options.global, maxEntries: 1 })
    : null;

  return {
    check(key: string, now = Date.now()): RateLimitResult {
      // Reject abusive per-client bursts and sustained floods FIRST so one attacker
      // cannot burn the isolate-wide global budget for legitimate students.
      if (burstLimiter) {
        const b = burstLimiter.check(key, now);
        if (!b.allowed) {
          return { ...b, scope: "burst" };
        }
      }

      const s = sustainedLimiter.check(key, now);
      if (!s.allowed) {
        return s;
      }

      if (globalLimiter) {
        const g = globalLimiter.check("__global__", now);
        if (!g.allowed) {
          return { ...g, scope: "global" };
        }
      }

      return s;
    },
    reset() {
      burstLimiter?.reset();
      sustainedLimiter?.reset();
      globalLimiter?.reset();
    },
  };
}

/**
 * Prevents distributed cache stampedes (e.g., many users hitting `?refresh=1`
 * simultaneously) by allowing a single global action per cooldown window.
 */
export function createGlobalCooldown(
  cooldownMs: number,
  maxKeys = 256
): GlobalCooldown {
  const nextAllowedAt = new Map<string, number>();

  return {
    tryAcquire(key = "__default__", now = Date.now()) {
      const target = nextAllowedAt.get(key) ?? 0;
      if (now < target) {
        return {
          allowed: false,
          retryAfterSec: Math.max(1, Math.ceil((target - now) / 1000)),
        };
      }
      sweepAndCap(nextAllowedAt, maxKeys, (expiry) => expiry <= now);
      nextAllowedAt.set(key, now + cooldownMs);
      return { allowed: true, retryAfterSec: 0 };
    },
    reset() {
      nextAllowedAt.clear();
    },
  };
}

/**
 * Request coalescing (singleflight) + bounded TTL L1 memory cache.
 * When thousands of concurrent users request the same case, answer, or query,
 * only ONE loader execution runs; all concurrent callers share the same Promise
 * and subsequent callers within `ttlMs` are served straight from RAM.
 */
export function createSingleflightCache<T>(
  options: SingleflightCacheOptions
): SingleflightCache<T> {
  const { ttlMs, maxEntries = 500, shouldCache } = options;
  const cache = new Map<string, { value: T; expiresAt: number }>();
  const inflight = new Map<string, Promise<T>>();

  return {
    async getOrLoad(
      key: string,
      loader: () => Promise<T>,
      now = Date.now()
    ): Promise<T> {
      const cached = cache.get(key);
      if (cached && cached.expiresAt > now) {
        return cached.value;
      }
      if (cached) {
        cache.delete(key);
      }

      const pending = inflight.get(key);
      if (pending) {
        return pending;
      }

      const promise = Promise.resolve()
        .then(loader)
        .then((value) => {
          const allowCache = shouldCache ? shouldCache(value) : true;
          if (allowCache) {
            sweepAndCap(cache, maxEntries, (entry) => entry.expiresAt <= now);
            cache.set(key, { value, expiresAt: now + ttlMs });
          }
          return value;
        })
        .finally(() => {
          inflight.delete(key);
        });

      inflight.set(key, promise);
      return promise;
    },
    clear() {
      cache.clear();
      inflight.clear();
    },
    size() {
      return cache.size;
    },
  };
}

/**
 * Builds standard RFC-friendly rate limit headers.
 * Note: Only attach these to `no-store` or `429` responses — never attach
 * per-IP remaining counts onto publicly CDN-cached `s-maxage` responses.
 */
export function rateLimitHeaders(
  result: RateLimitResult
): Record<string, string> {
  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.resetAtSec),
  };
  if (!result.allowed) {
    headers["Retry-After"] = String(result.retryAfterSec);
  }
  return headers;
}

/**
 * Extracts a best-effort client identifier preferring platform-verified
 * proxy headers on Vercel and Cloudflare.
 */
export function getClientIp(request: Request): string {
  const vercelIp = request.headers.get("x-vercel-forwarded-for");
  if (vercelIp) {
    const first = vercelIp.split(",")[0]?.trim();
    if (first) return first;
  }
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "anonymous";
}

export type ReadJsonResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: 400 | 413; error: string };

/**
 * Reads and parses a JSON request body while strictly enforcing `maxBytes`
 * (protects against Content-Length spoofing and chunked-transfer memory DoS).
 */
export async function readJsonBody<T>(
  request: Request,
  maxBytes = 16_384
): Promise<ReadJsonResult<T>> {
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const parsedLength = Number(contentLength);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: "Request payload is too large.",
      };
    }
  }

  const reader = request.body?.getReader();
  if (!reader) {
    return { ok: false, status: 400, error: "Invalid request payload." };
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return {
          ok: false,
          status: 413,
          error: "Request payload is too large.",
        };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, error: "Unable to read request body." };
  }

  if (totalBytes === 0) {
    return { ok: false, status: 400, error: "Empty request body." };
  }

  try {
    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const text = new TextDecoder("utf-8", { fatal: true }).decode(merged);
    return { ok: true, data: JSON.parse(text) as T };
  } catch {
    return { ok: false, status: 400, error: "Invalid JSON payload." };
  }
}

/** Validates Google Drive folder/file IDs to prevent query/cache-tag injection. */
export function isValidDriveId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{8,128}$/.test(id);
}

/** Validates HTTPS URLs against an optional hostname allowlist (SSRF protection). */
export function isAllowedHttpsUrl(
  rawUrl: string,
  allowedHosts?: readonly string[]
): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    if (!allowedHosts || allowedHosts.length === 0) return true;
    const host = parsed.hostname.toLowerCase();
    return allowedHosts.some((allowed) => host === allowed.toLowerCase());
  } catch {
    return false;
  }
}
