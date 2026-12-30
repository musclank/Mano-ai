import { clearSessionCookie, revokeSession } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) {
    return Response.json(
      { success: false, error: "Request origin required" },
      { status: 403, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  try {
    if (new URL(origin).origin !== new URL(request.url).origin) {
      return Response.json(
        { success: false, error: "Cross-origin request rejected" },
        { status: 403, headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }
    await revokeSession(request);
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store, max-age=0",
        "Set-Cookie": clearSessionCookie()
      }
    });
  } catch {
    return Response.json(
      { success: false, error: "Could not end session" },
      { status: 503, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
