import { getSessionUser } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await getSessionUser(request);
    return Response.json(
      { authenticated: Boolean(user), user },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    return Response.json(
      { authenticated: false, error: "Authentication service unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
