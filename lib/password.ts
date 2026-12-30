const ALGORITHM = "PBKDF2";
const HASH_NAME = "SHA-256";
const ITERATIONS = 600_000;
const SALT_BYTES = 16;
const KEY_BYTES = 32;
const encoder = new TextEncoder();

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) return null;
  try {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  } catch {
    return null;
  }
}

function validPassword(password: string): boolean {
  const length = Array.from(password).length;
  return length >= 12 && length <= 128 && encoder.encode(password).length <= 512;
}

async function derive(password: string, salt: Uint8Array): Promise<Uint8Array> {
  const material = await crypto.subtle.importKey(
    "raw",
    toArrayBuffer(encoder.encode(password)),
    ALGORITHM,
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: ALGORITHM, hash: HASH_NAME, salt: toArrayBuffer(salt), iterations: ITERATIONS },
    material,
    KEY_BYTES * 8
  );
  return new Uint8Array(bits);
}

/**
 * Creates a versioned PBKDF2-SHA-256 password hash.
 * Store the returned string only; never store or log the original password.
 */
export async function hashPassword(password: string): Promise<string> {
  if (!validPassword(password)) {
    throw new Error("Password must be 12–128 characters.");
  }

  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const derived = await derive(password, salt);
  return [
    "pbkdf2-sha256",
    String(ITERATIONS),
    toBase64Url(salt),
    toBase64Url(derived)
  ].join("$");
}

/**
 * Verifies only hashes produced with this supported format and work factor.
 * Malformed or unsupported hashes fail closed.
 */
export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  if (!validPassword(password) || typeof storedHash !== "string" || storedHash.length > 256) {
    return false;
  }

  const parts = storedHash.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2-sha256" || parts[1] !== String(ITERATIONS)) {
    return false;
  }

  const salt = fromBase64Url(parts[2]);
  const expected = fromBase64Url(parts[3]);
  if (!salt || salt.length !== SALT_BYTES || !expected || expected.length !== KEY_BYTES) {
    return false;
  }

  try {
    const actual = await derive(password, salt);
    let difference = 0;
    for (let index = 0; index < expected.length; index += 1) {
      difference |= expected[index] ^ actual[index];
    }
    return difference === 0;
  } catch {
    return false;
  }
}
