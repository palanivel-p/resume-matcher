import { describe, expect, it, vi } from "vitest";
import { AiServiceError, buildGroqBody, GROQ_URL, rewriteWithGroq } from "./groq";
import type { RewriteRequest } from "./rewrite";

const request: RewriteRequest = {
  bullets: ["Built a React dashboard"],
  requirements: ["React experience"],
  missingSkills: [],
};

const okAnswer = (content: string) =>
  new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 });

describe("buildGroqBody", () => {
  it("asks gpt-oss for strict JSON with low reasoning effort", () => {
    const body = buildGroqBody(request, "openai/gpt-oss-120b");
    expect(body.response_format).toMatchObject({ type: "json_schema", json_schema: { strict: true } });
    expect(body).toMatchObject({ reasoning_effort: "low", include_reasoning: false });
  });

  it("uses plain JSON mode and no reasoning options for other models", () => {
    const body = buildGroqBody(request, "llama-3.3-70b-versatile");
    expect(body.response_format).toEqual({ type: "json_object" });
    expect(body).not.toHaveProperty("reasoning_effort");
  });
});

describe("rewriteWithGroq", () => {
  it("sends the key to Groq and returns the parsed rewrites", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(
      okAnswer(JSON.stringify({ rewrites: [{ index: 1, rewritten: "Built a React dashboard for 12k users", reason: "Adds scale." }] })),
    );

    const rewrites = await rewriteWithGroq(request, { apiKey: "test-key", fetchImpl });

    expect(rewrites).toEqual([
      { original: "Built a React dashboard", rewritten: "Built a React dashboard for 12k users", reason: "Adds scale." },
    ]);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe(GROQ_URL);
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer test-key");
  });

  it("turns Groq's 429 into a 429 with the retry delay", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(
      new Response("{}", { status: 429, headers: { "retry-after": "12" } }),
    );
    const error = await rewriteWithGroq(request, { apiKey: "k", fetchImpl }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AiServiceError);
    expect(error).toMatchObject({ status: 429, retryAfterSeconds: 12 });
  });

  it("hides a rejected key behind a generic 502", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response("{}", { status: 401 }));
    await expect(rewriteWithGroq(request, { apiKey: "bad", fetchImpl })).rejects.toMatchObject({ status: 502 });
  });

  it("reports an unusable answer as a 502", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(okAnswer("not json"));
    await expect(rewriteWithGroq(request, { apiKey: "k", fetchImpl })).rejects.toMatchObject({ status: 502 });
  });

  it("reports a network failure as a 504", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockRejectedValue(new TypeError("fetch failed"));
    await expect(rewriteWithGroq(request, { apiKey: "k", fetchImpl })).rejects.toMatchObject({ status: 504 });
  });
});
