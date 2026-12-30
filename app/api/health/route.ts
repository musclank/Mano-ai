import { getManoDatabase } from "@/lib/cloudflare-db";

export const dynamic = "force-dynamic";

export async function GET() {
  let database: "connected" | "unavailable" = "unavailable";

  try {
    const db = getManoDatabase();
    const result = await db.prepare("SELECT 1 AS ok").first<{ ok: number }>();
    if (result?.ok === 1) database = "connected";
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
        status: database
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
