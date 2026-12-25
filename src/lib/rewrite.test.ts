import { describe, expect, it } from "vitest";
import { buildUserPrompt, parseModelOutput, REWRITE_LIMITS, RewriteOutputError, rewriteRequestSchema } from "./rewrite";

const bullets = ["Built a React dashboard", "Wrote Jest tests"];

describe("rewriteRequestSchema", () => {
  it("accepts a normal request and defaults missing skills to none", () => {
    const parsed = rewriteRequestSchema.parse({ bullets, requirements: ["React experience"] });
    expect(parsed.missingSkills).toEqual([]);
  });

  it("rejects too many bullets and blank ones", () => {
    const tooMany = Array.from({ length: REWRITE_LIMITS.maxBullets + 1 }, (_, i) => `Bullet ${i}`);
    expect(rewriteRequestSchema.safeParse({ bullets: tooMany, requirements: ["x"] }).success).toBe(false);
    expect(rewriteRequestSchema.safeParse({ bullets: ["   "], requirements: ["x"] }).success).toBe(false);
  });
});

describe("buildUserPrompt", () => {
  it("numbers the bullets and lists skills the model must not add", () => {
    const prompt = buildUserPrompt({ bullets, requirements: ["React experience"], missingSkills: ["GraphQL"] });
    expect(prompt).toContain("[1] Built a React dashboard");
    expect(prompt).toContain("[2] Wrote Jest tests");
    expect(prompt).toContain("do not add them to any bullet): GraphQL");
  });

  it("cuts the requirements to the character budget", () => {
    const requirements = Array.from({ length: 40 }, (_, i) => `Requirement ${i} `.padEnd(400, "x"));
    const prompt = buildUserPrompt({ bullets, requirements, missingSkills: [] });
    const requirementLines = prompt.split("\n").filter((line) => line.startsWith("- Requirement"));
    expect(requirementLines.length).toBeLessThan(requirements.length);
    expect(requirementLines.join("").length).toBeLessThanOrEqual(REWRITE_LIMITS.maxJobChars + requirementLines.length * 2);
  });
});

describe("parseModelOutput", () => {
  it("lines rewrites up with their originals using 1-based indexes", () => {
    const content = JSON.stringify({
      rewrites: [
        { index: 2, rewritten: "Raised test coverage with Jest", reason: "Leads with the result." },
        { index: 1, rewritten: "Built a React dashboard for 12k users", reason: "Adds scale." },
      ],
    });
    expect(parseModelOutput(content, bullets)).toEqual([
      { original: bullets[0], rewritten: "Built a React dashboard for 12k users", reason: "Adds scale." },
      { original: bullets[1], rewritten: "Raised test coverage with Jest", reason: "Leads with the result." },
    ]);
  });

  it("drops out-of-range, duplicate and empty rewrites", () => {
    const content = JSON.stringify({
      rewrites: [
        { index: 0, rewritten: "nope", reason: "" },
        { index: 3, rewritten: "nope", reason: "" },
        { index: 1, rewritten: "  ", reason: "" },
        { index: 2, rewritten: "First", reason: "" },
        { index: 2, rewritten: "Duplicate", reason: "" },
      ],
    });
    expect(parseModelOutput(content, bullets)).toEqual([{ original: bullets[1], rewritten: "First", reason: "" }]);
  });

  it("swaps typographic hyphens and spaces for plain ones", () => {
    const content = JSON.stringify({
      rewrites: [{ index: 1, rewritten: "Cut load time by 40\u00a0% through code\u2011splitting", reason: "Job\u2011style wording." }],
    });
    expect(parseModelOutput(content, bullets)).toEqual([
      { original: bullets[0], rewritten: "Cut load time by 40 % through code-splitting", reason: "Job-style wording." },
    ]);
  });

  it("throws a RewriteOutputError for bad JSON or no usable rewrites", () => {
    expect(() => parseModelOutput("not json", bullets)).toThrow(RewriteOutputError);
    expect(() => parseModelOutput('{"rewrites": []}', bullets)).toThrow(RewriteOutputError);
    expect(() => parseModelOutput('{"answer": "hi"}', bullets)).toThrow(RewriteOutputError);
  });
});
