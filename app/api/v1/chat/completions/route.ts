import { authenticateApiKey, type ApiKeyPrincipal } from "@/lib/api-key-auth";
import { getManoDatabase } from "@/lib/cloudflare-db";
import { getWorkersAI, type WorkersAIMessage } from "@/lib/cloudflare-ai";

export const dynamic = "force-dynamic";

const MODEL = "@cf/zai-org/glm-4.7-flash";
const MAX_MESSAGES = 40;
const MAX_MESSAGE_LENGTH = 12000;
const MAX_TOTAL_LENGTH = 24000;
const MAX_OUTPUT_TOKENS = 1024;

function error(status: number, message: string, code: string) {
  return Response.json(
    { error: { message, type: status === 401 ? "authentication_error" : status >= 500 ? "server_error" : "invalid_request_error", code } },
    { status, headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

async function allowInference(keyId: string): Promise<boolean> {
  const db = getManoDatabase();
  const now = Math.floor(Date.now() / 1000);
  const row = await db.prepare(
    `INSERT INTO auth_rate_limits (bucket_key, window_started_at, attempts, updated_at)
     VALUES (?, ?, 1, ?)
     ON CONFLICT(bucket_key) DO UPDATE SET
       attempts = CASE WHEN auth_rate_limits.window_started_at <= ? THEN 1 ELSE auth_rate_limits.attempts + 1 END,
       window_started_at = CASE WHEN auth_rate_limits.window_started_at <= ? THEN ? ELSE auth_rate_limits.window_started_at END,
       updated_at = ?
     RETURNING attempts`
  ).bind(`inference:${keyId}`, now, now, now - 60, now - 60, now, now)
    .first<{ attempts: number }>();
  return Boolean(row && row.attempts <= 30);
}

export async function POST(request: Request) {
  let principal: ApiKeyPrincipal | null;
  try { principal = await authenticateApiKey(request); }
  catch { return error(503, "API authentication service is temporarily unavailable.", "authentication_unavailable"); }
  if (!principal) return error(401, "A valid Mano AI API key is required.", "invalid_api_key");

  let body: {
    model?: unknown;
    messages?: unknown;
    max_tokens?: unknown;
    temperature?: unknown;
    stream?: unknown;
  };
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 65536) return error(413, "Request body exceeds 64 KB.", "request_too_large");
  try {
    body = await request.json() as typeof body;
  } catch {
    return error(400, "Request body must be valid JSON.", "invalid_json");
  }

  if (!body || typeof body !== "object") return error(400, "Request body must be a JSON object.", "invalid_json");
  if (body.stream === true) {
    return error(400, "Streaming is not enabled yet. Send stream=false or omit the field.", "streaming_not_supported");
  }
  if (body.model !== undefined && body.model !== MODEL) {
    return error(400, `Unsupported model. Available model: ${MODEL}`, "model_not_available");
  }
  if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > MAX_MESSAGES) {
    return error(400, `messages must contain between 1 and ${MAX_MESSAGES} items.`, "invalid_messages");
  }

  let totalLength = 0;
  const messages: WorkersAIMessage[] = [];
  for (const item of body.messages) {
    if (!item || typeof item !== "object") return error(400, "Each message must be an object.", "invalid_messages");
    const message = item as { role?: unknown; content?: unknown };
    if (!["system", "user", "assistant"].includes(String(message.role)) || typeof message.content !== "string") {
      return error(400, "Messages must use system, user, or assistant roles with text content.", "invalid_messages");
    }
    if (!message.content.trim() || message.content.length > MAX_MESSAGE_LENGTH) {
      return error(400, "Each message must contain 1 to 12,000 characters.", "message_too_large");
    }
    totalLength += message.content.length;
    messages.push({ role: message.role as WorkersAIMessage["role"], content: message.content });
  }
  if (totalLength > MAX_TOTAL_LENGTH) return error(400, "Combined message content exceeds 24,000 characters.", "context_too_large");

  const maxTokens = typeof body.max_tokens === "number" && Number.isInteger(body.max_tokens)
    ? Math.max(1, Math.min(body.max_tokens, MAX_OUTPUT_TOKENS))
    : 512;
  const temperature = typeof body.temperature === "number" && Number.isFinite(body.temperature)
    ? Math.max(0, Math.min(body.temperature, 2))
    : 0.7;

  try {
    if (!(await allowInference(principal.keyId))) {
      return error(429, "Rate limit exceeded. Maximum 30 requests per API key per minute.", "rate_limit_exceeded");
    }
    const ai = getWorkersAI();
    const result = await ai.run(MODEL, { messages, max_tokens: maxTokens, temperature }) as {
      id?: string;
      choices?: unknown[];
      response?: string;
      usage?: unknown;
    };
    if (Array.isArray(result?.choices)) {
      return Response.json(result, { headers: { "Cache-Control": "no-store, max-age=0" } });
    }
    if (typeof result?.response !== "string") throw new Error("Workers AI returned an unexpected response shape.");
    return Response.json({
      id: result.id || `mano-${crypto.randomUUID()}`,
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model: MODEL,
      choices: [{ index: 0, message: { role: "assistant", content: result.response }, finish_reason: "stop" }],
      ...(result.usage ? { usage: result.usage } : {})
    }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (cause) {
    console.error("[api/chat/completions] Inference failed:", cause);
    return error(503, "The AI model is temporarily unavailable. Check the Cloudflare Workers AI binding and daily allowance.", "inference_unavailable");
  }
}
