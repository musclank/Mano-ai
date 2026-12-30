import { getSessionUser } from "@/lib/auth-session";
import { getManoDatabase } from "@/lib/cloudflare-db";
import { generateOpaqueToken, hashToken } from "@/lib/auth-crypto";
import { allowAuthAttempt } from "@/lib/auth-security";

export const dynamic = "force-dynamic";

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function jsonError(status: number, error: string) {
  return Response.json({ success: false, error }, {
    status,
    headers: { "Cache-Control": "no-store, max-age=0" }
  });
}

export async function GET(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) return jsonError(401, "Sign in to manage API keys.");
    const db = getManoDatabase();
    const rows = await db.prepare(
      `SELECT id, name, prefix, created_at, last_used_at, expires_at, revoked_at
       FROM api_keys WHERE user_id = ? ORDER BY created_at DESC LIMIT 100`
    ).bind(user.id).all<{
      id: string; name: string; prefix: string; created_at: number;
      last_used_at: number | null; expires_at: number | null; revoked_at: number | null;
    }>();
    return Response.json({ success: true, keys: rows.results }, {
      headers: { "Cache-Control": "no-store, max-age=0" }
    });
  } catch {
    return jsonError(503, "API key service is temporarily unavailable.");
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError(403, "Cross-origin request rejected.");
  try {
    const user = await getSessionUser(request);
    if (!user) return jsonError(401, "Sign in to create an API key.");
    let body: { name?: unknown; expiresInDays?: unknown };
    try { body = await request.json() as { name?: unknown; expiresInDays?: unknown }; }
    catch { return jsonError(400, "Invalid request body."); }
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 48) return jsonError(400, "Enter a key name between 1 and 48 characters.");
    const allowedExpiry = [30, 90, 365, 0];
    const expiresInDays = typeof body.expiresInDays === "number" ? body.expiresInDays : 0;
    if (!allowedExpiry.includes(expiresInDays)) return jsonError(400, "Invalid key expiration.");
    
    if (!(await allowAuthAttempt(request, `api-key-create:${user.id}`))) return jsonError(429, "Too many key creation attempts. Try again in 15 minutes.");
    const db = getManoDatabase();
    const activeCount = await db.prepare(
      "SELECT COUNT(*) AS total FROM api_keys WHERE user_id = ? AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at > ?)"
    ).bind(user.id, Math.floor(Date.now() / 1000)).first<{ total: number }>();
    if ((activeCount?.total ?? 0) >= 10) return jsonError(409, "You can have up to 10 active API keys. Revoke an existing key first.");
    const now = Math.floor(Date.now() / 1000);
    const id = crypto.randomUUID();
    const secret = `mano_live_${generateOpaqueToken(32)}`;
    const prefix = secret.slice(0, 18);
    const keyHash = await hashToken(secret);
    const expiresAt = expiresInDays === 0 ? null : now + expiresInDays * 86400;
    const result = await db.prepare(
      `INSERT INTO api_keys (id, user_id, name, prefix, key_hash, created_at, last_used_at, expires_at, revoked_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL, ?, NULL)`
    ).bind(id, user.id, name, prefix, keyHash, now, expiresAt).run();
    if (!result.success) return jsonError(503, "The API key could not be saved.");
    return Response.json({
      success: true,
      key: { id, name, prefix, secret, created_at: now, expires_at: expiresAt }
    }, {
      status: 201,
      headers: { "Cache-Control": "no-store, max-age=0" }
    });
  } catch {
    return jsonError(503, "API key service is temporarily unavailable.");
  }
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return jsonError(403, "Cross-origin request rejected.");
  try {
    const user = await getSessionUser(request);
    if (!user) return jsonError(401, "Sign in to revoke an API key.");
    let body: { id?: unknown };
    try { body = await request.json() as { id?: unknown }; }
    catch { return jsonError(400, "Invalid request body."); }
    if (typeof body.id !== "string" || body.id.length > 64) return jsonError(400, "Invalid API key.");
    const db = getManoDatabase();
    const now = Math.floor(Date.now() / 1000);
    const result = await db.prepare(
      "UPDATE api_keys SET revoked_at = ? WHERE id = ? AND user_id = ? AND revoked_at IS NULL"
    ).bind(now, body.id, user.id).run();
    if (!result.success) return jsonError(503, "The API key could not be revoked.");
    return Response.json({ success: true }, {
      headers: { "Cache-Control": "no-store, max-age=0" }
    });
  } catch {
    return jsonError(503, "API key service is temporarily unavailable.");
  }
}
