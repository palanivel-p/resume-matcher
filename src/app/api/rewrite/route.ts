import { z } from "zod";
import { AiServiceError, DEFAULT_MODEL, rewriteWithGroq } from "@/lib/groq";
import { clientKey, DailyLimiter, limitFromEnv } from "@/lib/rate-limit";
import { rewriteRequestSchema, type RewriteResponse, type RewriteStatus } from "@/lib/rewrite";

const MAX_BODY_CHARS = 32_000;

// Defaults stay under Groq's free plan (about 100 requests a day for gpt-oss-120b).
const limiter = new DailyLimiter(
  limitFromEnv(process.env.REWRITE_LIMIT_PER_USER, 5),
  limitFromEnv(process.env.REWRITE_LIMIT_GLOBAL, 80),
);

const isEnabled = () => Boolean(process.env.GROQ_API_KEY);

function errorResponse(status: number, error: string, extra: Record<string, unknown> = {}) {
  return Response.json({ error, ...extra }, { status });
}

/** Lets the page show whether AI rewriting is available and how many uses are left. */
export async function GET(request: Request) {
  const status: RewriteStatus = {
    enabled: isEnabled(),
    remainingToday: limiter.remaining(clientKey(request.headers)),
    limitPerDay: limiter.perKeyLimit,
  };
  return Response.json(status, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return errorResponse(503, "AI rewriting isn't set up on this server. The match analysis still works.");
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) return errorResponse(413, "That request is too large.");

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return errorResponse(400, "The request wasn't valid JSON.");
  }
  const parsed = rewriteRequestSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(400, "Some of the request fields are invalid.", { details: z.flattenError(parsed.error).fieldErrors });
  }

  const key = clientKey(request.headers);
  const decision = limiter.take(key);
  if (!decision.allowed) {
    const error =
      decision.reason === "global"
        ? "Today's free AI rewrites are used up for everyone. They reset at midnight UTC."
        : `You've used today's ${limiter.perKeyLimit} free rewrites. They reset at midnight UTC.`;
    return errorResponse(429, error, { remainingToday: 0 });
  }

  try {
    const rewrites = await rewriteWithGroq(parsed.data, { apiKey, model: process.env.GROQ_MODEL || DEFAULT_MODEL });
    const result: RewriteResponse = { rewrites, remainingToday: decision.remaining };
    return Response.json(result);
  } catch (error) {
    limiter.refund(key); // the visitor shouldn't pay for our upstream failure
    if (error instanceof AiServiceError) {
      return errorResponse(error.status, error.message, { retryAfterSeconds: error.retryAfterSeconds });
    }
    console.error("Unexpected rewrite failure", error);
    return errorResponse(500, "Something went wrong while rewriting. Try again.");
  }
}
