import 'server-only';

import { getDatabase } from '@/server/db/sqlite';

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

/**
 * Persistent SQLite-backed sliding-window rate limiter for auth, contact, and privacy endpoints.
 */
export function checkSlidingRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const db = getDatabase();
  const now = Date.now();
  const cutoff = now - windowMs;

  // Prune expired entries for this bucket
  db.prepare(
    'DELETE FROM rate_limit_hits WHERE bucket_key = ? AND hit_at <= ?'
  ).run(key, cutoff);

  const rows = db
    .prepare(
      'SELECT hit_at FROM rate_limit_hits WHERE bucket_key = ? ORDER BY hit_at ASC'
    )
    .all(key) as Array<{ hit_at: number }>;

  if (rows.length >= maxRequests) {
    const oldest = rows[0]?.hit_at ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }

  db.prepare(
    'INSERT INTO rate_limit_hits (bucket_key, hit_at) VALUES (?, ?)'
  ).run(key, now);

  return { allowed: true, retryAfterSeconds: 0 };
}

export function clearRateLimitBucketsForTest(): void {
  const db = getDatabase();
  db.prepare('DELETE FROM rate_limit_hits').run();
}
