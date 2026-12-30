import { getManoDatabase } from "@/lib/cloudflare-db";
import { hashToken } from "@/lib/auth-crypto";

const SESSION_COOKIE = "mano_session";

export type ManoSessionUser = {
  id: string;
  email: string;
};

function readCookie(request: Request, name: string): string | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return value.join("=") || null;
  }
  return null;
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function getSessionUser(request: Request): Promise<ManoSessionUser | null> {
  const token = readCookie(request, SESSION_COOKIE);
  if (!token || token.length > 200) return null;

  const tokenHash = await hashToken(token);
  const db = getManoDatabase();
  const row = await db.prepare(
    `SELECT users.id, users.email
     FROM sessions
     INNER JOIN users ON users.id = sessions.user_id
     WHERE sessions.token_hash = ?
       AND sessions.revoked_at IS NULL
       AND sessions.expires_at > ?
       AND users.status = 'active'
     LIMIT 1`
  ).bind(tokenHash, Math.floor(Date.now() / 1000)).first<ManoSessionUser>();

  return row ?? null;
}

export async function revokeSession(request: Request): Promise<void> {
  const token = readCookie(request, SESSION_COOKIE);
  if (!token || token.length > 200) return;
  const tokenHash = await hashToken(token);
  const db = getManoDatabase();
  await db.prepare(
    "UPDATE sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL"
  ).bind(Math.floor(Date.now() / 1000), tokenHash).run();
}

export function clearSessionCookie(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}
