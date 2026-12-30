import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Minimal D1 interfaces keep the app independent of generated Wrangler types.
 * Run `wrangler types --env-interface CloudflareEnv` after adding the binding
 * if you want the generated Cloudflare types throughout the project.
 */
export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(columnName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean; meta?: unknown }>;
  run<T = Record<string, unknown>>(): Promise<{ success: boolean; meta?: unknown }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<T[]>;
  exec(query: string): Promise<{ count: number; duration: number }>;
}

type ManoCloudflareEnv = {
  MANO_DB?: D1Database;
};

/**
 * Request-scoped Cloudflare D1 binding accessor.
 * Call only from a dynamic server route or server-only code handling a request.
 * It intentionally throws if MANO_DB has not been provisioned and bound.
 */
export function getManoDatabase(): D1Database {
  const { env } = getCloudflareContext();
  const database = (env as unknown as ManoCloudflareEnv).MANO_DB;

  if (!database) {
    throw new Error(
      "Mano AI database is not configured. Provision Cloudflare D1 and add the MANO_DB binding before enabling this feature.",
    );
  }

  return database;
}
