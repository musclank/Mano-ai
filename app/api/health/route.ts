import { getManoDatabase } from "@/lib/cloudflare-db";

export const dynamic = "force-dynamic";

const requiredTables = ["users", "sessions", "api_keys", "auth_rate_limits"] as const;
const requiredIndexes = [
  "users_email_unique",
  "sessions_user_id_idx",
  "sessions_expiry_idx",
  "api_keys_user_id_idx",
  "api_keys_active_lookup_idx",
  "auth_rate_limits_updated_idx"
] as const;

export async function GET() {
  let database: "connected" | "unavailable" = "unavailable";
  let schema: {
    tables: Record<string, boolean>;
    indexes: Record<string, boolean>;
    complete: boolean;
  } | null = null;

  try {
    const db = getManoDatabase();
    const rows = await db
      .prepare("SELECT type, name FROM sqlite_master WHERE type IN ('table', 'index')")
      .all<{ type: string; name: string }>();

    if (rows.success) {
      database = "connected";
      const names = new Set(rows.results.map((row) => row.name));
      const tables = Object.fromEntries(requiredTables.map((name) => [name, names.has(name)]));
      const indexes = Object.fromEntries(requiredIndexes.map((name) => [name, names.has(name)]));
      schema = {
        tables,
        indexes,
        complete: Object.values(tables).every(Boolean) && Object.values(indexes).every(Boolean)
      };
    }
  } catch {
    database = "unavailable";
  }

  return Response.json(
    {
      ok: true,
      service: "mano-ai",
      status: "online",
      environment: process.env.NODE_ENV ?? "unknown",
      database: {
        provider: "cloudflare-d1",
        binding: "MANO_DB",
        status: database,
        schema
      },
      capabilities: {
        health: true,
        model_catalogue: true,
        public_catalogue_api: true,
        authentication: false,
        api_keys: false,
        live_inference: false,
        provider_routing: false,
        usage_metering: false
      },
      checkedAt: new Date().toISOString()
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0"
      }
    }
  );
}
