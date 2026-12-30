import { getManoDatabase } from "@/lib/cloudflare-db";
import { generateOpaqueToken, hashToken } from "@/lib/auth-crypto";
import { hashPassword } from "@/lib/password";
import { allowAuthAttempt, authError, isSameOrigin } from "@/lib/auth-security";

export const dynamic = "force-dynamic";

const SESSION_SECONDS = 60 * 60 * 24 * 7;

export async function POST(request: Request) {
  let failureStage = "rate_limit";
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
  if (
    normalizedEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
    normalizedEmail.includes("..")
  ) {
    return authError(400, "Enter a valid email address.");
  }
  if (Array.from(password).length < 12 || Array.from(password).length > 128 || new TextEncoder().encode(password).length > 512) {
    return authError(400, "Use a password between 12 and 128 characters.");
  }

  try {
    if (!(await allowAuthAttempt(request, normalizedEmail))) {
      return authError(429, "Too many attempts. Try again in 15 minutes.");
    }

    failureStage = "database_binding";
    const db = getManoDatabase();
    const userId = crypto.randomUUID();
    const now = Math.floor(Date.now() / 1000);
    failureStage = "password_hash";
    const passwordHash = await hashPassword(password);

    failureStage = "user_insert";
    const inserted = await db.prepare(
      `INSERT OR IGNORE INTO users (id, email, password_hash, email_verified_at, status, created_at, updated_at)
       VALUES (?, ?, ?, NULL, 'active', ?, ?)
       RETURNING id`
    ).bind(userId, normalizedEmail, passwordHash, now, now).first<{ id: string }>();

    if (!inserted) {
      return authError(409, "An account with this email already exists. Sign in instead.");
    }

    failureStage = "session_insert";
    const sessionToken = generateOpaqueToken();
    const tokenHash = await hashToken(sessionToken);
    const sessionId = crypto.randomUUID();
    const expiresAt = now + SESSION_SECONDS;

    try {
      await db.prepare(
        `INSERT INTO sessions (id, user_id, token_hash, csrf_token_hash, expires_at, created_at, last_seen_at, revoked_at)
         VALUES (?, ?, ?, NULL, ?, ?, ?, NULL)`
      ).bind(sessionId, userId, tokenHash, expiresAt, now, now).run();
    } catch (sessionError) {
      // Avoid leaving an account that was created without a usable login session.
      await db.prepare("DELETE FROM users WHERE id = ?").bind(userId).run();
      throw sessionError;
    }

    return Response.json(
      { success: true, user: { id: userId, email: normalizedEmail }, emailVerification: "not-configured" },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store, max-age=0",
          "Set-Cookie": `mano_session=${sessionToken}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_SECONDS}`
        }
      }
    );
  } catch (error) {
    console.error("[auth/register] Registration failed:", error);
    return Response.json(
      { success: false, error: "Registration is temporarily unavailable. Check the database setup and try again.", code: `AUTH_REGISTER_${failureStage.toUpperCase()}` },
      { status: 503, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
