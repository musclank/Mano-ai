const encoder = new TextEncoder();

/** Generates a cryptographically random opaque token suitable for a session cookie. */
export function generateOpaqueToken(byteLength = 32): string {
  if (!Number.isInteger(byteLength) || byteLength < 32 || byteLength > 64) {
    throw new Error("Token length must be between 32 and 64 bytes.");
  }

  const bytes = crypto.getRandomValues(new Uint8Array(byteLength));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

/** Returns a lowercase SHA-256 hex digest for storing token hashes, never raw tokens. */
export async function hashToken(token: string): Promise<string> {
  if (!token || token.length > 200) {
    throw new Error("Invalid token.");
  }
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
