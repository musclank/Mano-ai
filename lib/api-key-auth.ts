import { getManoDatabase } from "@/lib/cloudflare-db";
import { hashToken } from "@/lib/auth-crypto";

export type ApiKeyPrincipal = {
  keyId: string;
  userId: string;
  email: string;
  keyName: string;
};

export async function authenticateApiKey(request: Request): Promise<ApiKeyPrincipal | null> {
  const authorization = request.headers.get("authorization") || "";
  const match = authorization.match(/^Bearer (mano_live_[A-Za-z0-9_-]{40,100})$/);
  if (!match) return null;

  const secret = match[1];
  const prefix = secret.slice(0, 18);
  const keyHash = await hashToken(secret);
  const db = getManoDatabase();
  const now = Math.floor(Date.now() / 1000);
  const row = await db.prepare(
    `SELECT api_keys.id AS keyId, api_keys.user_id AS userId,
            api_keys.name AS keyName, users.email AS email
     FROM api_keys
     INNER JOIN users ON users.id = api_keys.user_id
     WHERE api_keys.prefix = ?
       AND api_keys.key_hash = ?
       AND api_keys.revoked_at IS NULL
       AND (api_keys.expires_at IS NULL OR api_keys.expires_at > ?)
       AND users.status = 'active'
     LIMIT 1`
  ).bind(prefix, keyHash, now).first<ApiKeyPrincipal>();

  if (!row) return null;
  await db.prepare("UPDATE api_keys SET last_used_at = ? WHERE id = ? AND revoked_at IS NULL")
    .bind(now, row.keyId).run();
  return row;
}
