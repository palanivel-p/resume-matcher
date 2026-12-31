import { buildUserPrompt, parseModelOutput, REWRITE_JSON_SCHEMA, RewriteOutputError, SYSTEM_PROMPT } from "./rewrite";
import type { RewriteItem, RewriteRequest } from "./rewrite";

/**
 * Server-side client for Groq's free tier (OpenAI-compatible chat completions).
 * Never import this from client code: it is only called by the API route, where
 * the API key lives.
 */

export const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
export const DEFAULT_MODEL = "openai/gpt-oss-120b";

/** Models that support strict JSON-schema output on Groq. Others fall back to plain JSON mode. */
const STRICT_SCHEMA_MODELS = new Set(["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b"]);

export class AiServiceError extends Error {
  constructor(
    message: string,
    /** HTTP status our API route should answer with. */
    readonly status: number,
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
  }
}

interface GroqOptions {
  apiKey: string;
  model?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export function buildGroqBody(request: RewriteRequest, model: string) {
  const isGptOss = model.startsWith("openai/gpt-oss");
  return {
    model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserPrompt(request) },
    ],
    response_format: STRICT_SCHEMA_MODELS.has(model)
      ? { type: "json_schema", json_schema: { name: "bullet_rewrites", strict: true, schema: REWRITE_JSON_SCHEMA } }
      : { type: "json_object" },
    temperature: 0.2, // low, so the rewrites stay close to the original
    max_completion_tokens: 2048,
    // Low reasoning effort keeps each request well inside the free plan's 8K tokens-per-minute limit.
    ...(isGptOss ? { reasoning_effort: "low", include_reasoning: false } : {}),
  };
}

export async function rewriteWithGroq(request: RewriteRequest, options: GroqOptions): Promise<RewriteItem[]> {
  const { apiKey, model = DEFAULT_MODEL, fetchImpl = fetch, timeoutMs = 30_000 } = options;

  let response: Response;
  try {
    response = await fetchImpl(GROQ_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(buildGroqBody(request, model)),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    throw new AiServiceError("Couldn't reach the AI service. Try again in a minute.", 504);
  }

  if (response.status === 429) {
    const retryAfter = Number(response.headers.get("retry-after"));
    throw new AiServiceError(
      "The free AI quota is used up for the moment. Try again a bit later.",
      429,
      Number.isFinite(retryAfter) && retryAfter > 0 ? Math.ceil(retryAfter) : undefined,
    );
  }
  if (response.status === 401 || response.status === 403) {
    console.error("Groq rejected the API key (status %d). Check GROQ_API_KEY.", response.status);
    throw new AiServiceError("AI rewriting is misconfigured on this server.", 502);
  }
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error("Groq error %d: %s", response.status, detail.slice(0, 500));
    throw new AiServiceError("The AI service returned an error. Try again in a minute.", 502);
  }

  const data: unknown = await response.json().catch(() => null);
  const content = (data as { choices?: { message?: { content?: unknown } }[] } | null)?.choices?.[0]?.message?.content;
  if (typeof content !== "string") {
    throw new AiServiceError("The AI service sent an empty answer. Try again.", 502);
  }

  try {
    return parseModelOutput(content, request.bullets);
  } catch (error) {
    if (error instanceof RewriteOutputError) throw new AiServiceError(`${error.message} Try again.`, 502);
    throw error;
  }
}
