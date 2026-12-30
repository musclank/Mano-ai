import { clearSessionCookie, revokeSession } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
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
