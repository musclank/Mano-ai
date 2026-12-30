import { authenticateApiKey } from "@/lib/api-key-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const principal = await authenticateApiKey(request);
    if (!principal) {
      return Response.json(
        { error: "A valid Mano AI API key is required." },
        { status: 401, headers: { "Cache-Control": "no-store, max-age=0", "WWW-Authenticate": "Bearer" } }
      );
    }
    return Response.json({
      object: "authenticated_account",
      user: { email: principal.email },
      api_key: { id: principal.keyId, name: principal.keyName },
      note: "This endpoint verifies API key authentication. It does not provide model inference."
    }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch {
    return Response.json(
      { error: "API authentication service is temporarily unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
