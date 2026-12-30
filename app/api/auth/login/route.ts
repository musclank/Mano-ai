import { getManoDatabase } from "@/lib/cloudflare-db";
import { generateOpaqueToken, hashToken } from "@/lib/auth-crypto";
import { verifyPassword } from "@/lib/password";
import { allowAuthAttempt, authError, isSameOrigin } from "@/lib/auth-security";

export const dynamic = "force-dynamic";

const SESSION_SECONDS = 60 * 60 * 24 * 7;

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return authError(403, "Cross-origin request rejected.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return authError(400, "Invalid request body.");
  }

  if (!body || typeof body !== "object") return authError(400, "Invalid request body.");
  const { email, password } = body as Record<string, unknown>;
  if (typeof email !== "string" || typeof password !== "string") {
    return authError(400, "Email and password are required.");
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return authError(400, "Invalid email or password.");
  }
  if (password.length > 128 || new TextEncoder().encode(password).length > 512) {
    return authError(400, "Invalid email or password.");
  }

  try {
    if (!(await allowAuthAttempt(request, normalizedEmail))) {
      return authError(429, "Too many attempts. Try again in 15 minutes.");
    }

    const db = getManoDatabase();
    const user = await db.prepare(
      "SELECT id, email, password_hash FROM users WHERE email = ? COLLATE NOCASE AND status = 'active' LIMIT 1"
    ).bind(normalizedEmail).first<{ id: string; email: string; password_hash: string }>();

    // Use a fixed dummy hash operation for unknown accounts to reduce timing-based enumeration.
    const valid = user
      ? await verifyPassword(password, user.password_hash)
      : await verifyPassword(password, "pbkdf2-sha256$600000$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA");

    if (!user || !valid) return authError(401, "Invalid email or password.");

    const now = Math.floor(Date.now() / 1000);
    const sessionToken = generateOpaqueToken();
    const tokenHash = await hashToken(sessionToken);
    await db.prepare(
      `INSERT INTO sessions (id, user_id, token_hash, csrf_token_hash, expires_at, created_at, last_seen_at, revoked_at)
       VALUES (?, ?, ?, NULL, ?, ?, ?, NULL)`
    ).bind(crypto.randomUUID(), user.id, tokenHash, now + SESSION_SECONDS, now, now).run();

    return Response.json(
      { success: true, user: { id: user.id, email: user.email } },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
          "Set-Cookie": `mano_session=${sessionToken}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_SECONDS}`
        }
      }
    );
  } catch {
    return authError(503, "Sign-in is temporarily unavailable. Check the database setup and try again.");
  }
}
