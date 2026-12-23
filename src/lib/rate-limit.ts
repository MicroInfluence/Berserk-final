import { getCloudflareEnv } from "./cloudflare";

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const xff = request.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const xReal = request.headers.get("x-real-ip");
  if (xReal) return xReal.trim();
  return "unknown";
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

export async function checkRateLimit(
  rateKey: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const { db } = await getCloudflareEnv();
  if (!db) {
    // No D1 binding in pure static/dev check; allow cleanly rather than using broken in-memory Map
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const now = Math.floor(Date.now() / 1000);
  const resetAt = now + windowSeconds;

  const existing = await db
    .prepare("SELECT count, reset_at FROM rate_limits WHERE rate_key = ?")
    .bind(rateKey)
    .first<{ count: number; reset_at: number }>();

  if (!existing || existing.reset_at <= now) {
    await db
      .prepare(
        "INSERT INTO rate_limits (rate_key, count, reset_at) VALUES (?, 1, ?) ON CONFLICT(rate_key) DO UPDATE SET count = 1, reset_at = excluded.reset_at"
      )
      .bind(rateKey, resetAt)
      .run();
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, existing.reset_at - now),
    };
  }

  await db
    .prepare("UPDATE rate_limits SET count = count + 1 WHERE rate_key = ?")
    .bind(rateKey)
    .run();

  return { allowed: true, retryAfterSeconds: 0 };
}
