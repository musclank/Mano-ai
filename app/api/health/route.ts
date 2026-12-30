export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(
    {
      ok: true,
      service: "mano-ai",
      status: "online",
      environment: process.env.NODE_ENV ?? "unknown",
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
