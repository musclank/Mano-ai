import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";

const ALGORITHM = "scrypt";
const COST = 1 << 14;
const BLOCK_SIZE = 8;
const PARALLELIZATION = 1;
const SALT_BYTES = 16;
const KEY_BYTES = 32;
const MAXMEM_BYTES = 64 * 1024 * 1024;
const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64url");
}

function fromBase64Url(value: string): Buffer | null {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) return null;
  try {
    return Buffer.from(value, "base64url");
  } catch {
    return null;
  }
}

function validPassword(password: string): boolean {
  const length = Array.from(password).length;
  return length >= 12 && length <= 128 && encoder.encode(password).length <= 512;
}

function derive(password: string, salt: Uint8Array): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(
      password,
      Buffer.from(salt),
      KEY_BYTES,
      {
        N: COST,
        r: BLOCK_SIZE,
        p: PARALLELIZATION,
        maxmem: MAXMEM_BYTES,
      },
      (error, derivedKey) => {
        if (error) reject(error);
        else resolve(derivedKey);
      },
    );
  });
}

/**
 * Creates a versioned scrypt password hash.
 * scrypt uses Cloudflare Workers' supported node:crypto implementation;
 * WebCrypto PBKDF2 is capped at 100,000 iterations in the Workers runtime.
 */
export async function hashPassword(password: string): Promise<string> {
  if (!validPassword(password)) {
    throw new Error("Password must be 12–128 characters.");
  }

  const salt = randomBytes(SALT_BYTES);
  const derived = await derive(password, salt);
  return [
    ALGORITHM,
    String(COST),
    String(BLOCK_SIZE),
    String(PARALLELIZATION),
    toBase64Url(salt),
    toBase64Url(derived),
  ].join("$");
}

/**
 * Verifies versioned scrypt hashes and legacy PBKDF2 hashes.
 * Legacy PBKDF2 is derived through node:crypto rather than WebCrypto so
 * hashes created before this migration remain verifiable on Cloudflare.
 */
export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  if (!validPassword(password) || typeof storedHash !== "string" || storedHash.length > 512) {
    return false;
  }

  const parts = storedHash.split("$");

  if (
    parts.length === 6 &&
    parts[0] === ALGORITHM &&
    parts[1] === String(COST) &&
    parts[2] === String(BLOCK_SIZE) &&
    parts[3] === String(PARALLELIZATION)
  ) {
    const salt = fromBase64Url(parts[4]);
    const expected = fromBase64Url(parts[5]);
    if (!salt || salt.length !== SALT_BYTES || !expected || expected.length !== KEY_BYTES) {
      return false;
    }

    try {
      const actual = await derive(password, salt);
      return timingSafeEqual(actual, expected);
    } catch {
      return false;
    }
  }

  if (parts.length === 4 && parts[0] === "pbkdf2-sha256" && parts[1] === "600000") {
    const salt = fromBase64Url(parts[2]);
    const expected = fromBase64Url(parts[3]);
    if (!salt || salt.length !== SALT_BYTES || !expected || expected.length !== KEY_BYTES) {
      return false;
    }

    try {
      const { pbkdf2 } = await import("node:crypto");
      const actual = await new Promise<Buffer>((resolve, reject) => {
        pbkdf2(password, salt, 600_000, KEY_BYTES, "sha256", (error, key) => {
          if (error) reject(error);
          else resolve(key);
        });
      });
      return timingSafeEqual(actual, expected);
    } catch {
      return false;
    }
  }

  return false;
}
