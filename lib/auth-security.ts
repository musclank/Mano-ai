import { getManoDatabase } from "@/lib/cloudflare-db";


const WINDOW_SECONDS = 15 * 60;
const IP_LIMIT = 20;
const IDENTITY_LIMIT = 5;

type Counter = { attempts: number; window_started_at: number };

async function consume(bucketKey: string, limit: number, now: number): Promise<boolean> {
  const db = getManoDatabase();
  const row = await db.prepare(
    `INSERT INTO auth_rate_limits (bucket_key, window_started_at, attempts, updated_at)
     VALUES (?, ?, 1, ?)
     ON CONFLICT(bucket_key) DO UPDATE SET
       attempts = CASE
         WHEN auth_rate_limits.window_started_at <= ? THEN 1
         ELSE auth_rate_limits.attempts + 1
       END,
       window_started_at = CASE
         WHEN auth_rate_limits.window_started_at <= ? THEN ?
         ELSE auth_rate_limits.window_started_at
       END,
       updated_at = ?
     RETURNING attempts, window_started_at`
  ).bind(
    bucketKey, now, now,
    now - WINDOW_SECONDS, now - WINDOW_SECONDS, now, now
  ).first<Counter>();

  return Boolean(row && row.attempts <= limit);
}

/** Persistent D1-backed limits; fail closed if the counter table is unavailable. */
export async function allowAuthAttempt(request: Request, identity: string): Promise<boolean> {
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const digestKey = async (value: string) => {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  };
  const ipHash = await digestKey(`ip:${ip}`);
  const identityHash = await digestKey(`identity:${identity.toLowerCase()}`);
  const now = Math.floor(Date.now() / 1000);

  const ipAllowed = await consume(`ip:${ipHash}`, IP_LIMIT, now);
  const identityAllowed = await consume(`identity:${identityHash}`, IDENTITY_LIMIT, now);
  return ipAllowed && identityAllowed;
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export function authError(status: number, error: string): Response {
  return Response.json(
    { success: false, error },
    { status, headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
