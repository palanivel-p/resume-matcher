import { describe, expect, it } from "vitest";
import { analyzeMatch, checkSkills, cosineSimilarity, MatchInputError, skillWeight, verdictFor, type Embedder } from "./match";

/**
 * A stand-in for the real model: a bag-of-words vector. Sentences that share
 * words get a higher similarity, identical sentences get exactly 1.
 */
const DIMENSIONS = 512;
function hashWord(word: string): number {
  let hash = 0;
  for (const char of word) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % DIMENSIONS;
}
const fakeEmbed: Embedder = async (texts) =>
  texts.map((text) => {
    const vector = new Array<number>(DIMENSIONS).fill(0);
    for (const word of text.toLowerCase().match(/[a-z]+/g) ?? []) vector[hashWord(word)] += 1;
    return vector;
  });

describe("cosineSimilarity", () => {
  it("is 1 for identical directions, 0 for unrelated ones, and 0 for empty vectors", () => {
    expect(cosineSimilarity([1, 2, 3], [2, 4, 6])).toBeCloseTo(1);
    expect(cosineSimilarity([1, 0], [0, 1])).toBe(0);
    expect(cosineSimilarity([0, 0], [1, 1])).toBe(0);
  });
});

describe("analyzeMatch", () => {
  const job = "Requirements:\n- Design responsive dashboards with charts\n- Manage Kubernetes clusters on AWS";
  const resume = "• Design responsive dashboards with charts\n• Teach yoga classes on weekends";

  it("marks a requirement the résumé shows as strong and one it doesn't as a gap", async () => {
    const result = await analyzeMatch(resume, job, fakeEmbed);

    expect(result.requirements).toHaveLength(2);
    expect(result.requirements[0]).toMatchObject({
      requirement: "Design responsive dashboards with charts",
      status: "strong",
      evidence: "Design responsive dashboards with charts",
    });
    expect(result.requirements[1].status).toBe("gap");
  });

  it("says what each résumé sentence does for the job", async () => {
    const { sentences } = await analyzeMatch(resume, job, fakeEmbed);

    expect(sentences.map(({ sentence, status }) => ({ sentence, status }))).toEqual([
      { sentence: "Design responsive dashboards with charts", status: "strong" },
      { sentence: "Teach yoga classes on weekends", status: "gap" },
    ]);
    expect(sentences[0].requirement).toBe("Design responsive dashboards with charts");
  });

  it("blends the skill score and the sentence coverage into one score", async () => {
    const result = await analyzeMatch(resume, job, fakeEmbed);

    expect(result.missingSkills).toEqual(["AWS", "Kubernetes"]);
    expect(result.matchedSkills).toEqual([]);
    expect(result.skillScore).toBe(0);
    expect(result.score).toBe(Math.round((1 - skillWeight(2)) * result.semanticScore));
    expect(result.verdict).toBe(verdictFor(result.score));
  });

  it("uses sentence coverage alone when the job names no skills we know", async () => {
    const result = await analyzeMatch(
      "• Answered customer emails and phone calls every day",
      "- Answer customer emails and phone calls with care",
      fakeEmbed,
    );
    expect(result.skillScore).toBeNull();
    expect(result.score).toBe(result.semanticScore);
  });

  it("rejects a job post with no requirements in it", async () => {
    await expect(analyzeMatch(resume, "   ", fakeEmbed)).rejects.toBeInstanceOf(MatchInputError);
  });
});

describe("checkSkills", () => {
  const job = "- Run Salesforce reports and SQL queries";
  const resume = "• Built Salesforce dashboards";

  it("counts a visitor's own skills like the ones in the dictionary", () => {
    expect(checkSkills(resume, job, 50)).toMatchObject({ missingSkills: ["SQL"], matchedSkills: [], skillScore: 0, score: 44 });
    expect(checkSkills(resume, job, 50, ["Salesforce", "SAP"])).toEqual({
      missingSkills: ["SQL"],
      matchedSkills: ["Salesforce"],
      extraSkills: [],
      skillScore: 50,
      score: 50,
      verdict: "Partial match",
    });
  });

  it("gives a job that names no known skills a skill score once one is added", () => {
    const nurse = "- Triage patients on a busy ward";
    expect(checkSkills("• Triage nurse", nurse, 40)).toMatchObject({ skillScore: null, score: 40 });
    expect(checkSkills("• Triage nurse", nurse, 40, ["Triage"])).toMatchObject({ skillScore: 100, score: 47 });
  });

  it("doesn't let one or two shared skills decide the score", () => {
    const developer = "• Built web apps with React, TypeScript, Figma, Jest and Docker";
    expect(checkSkills(developer, "- Plan events with our designers in Figma", 30)).toMatchObject({ skillScore: 100, score: 38 });
    expect(checkSkills(developer, "- React, TypeScript, Figma, Jest and Docker", 30)).toMatchObject({ skillScore: 100, score: 72 });
    expect([0, 1, 5, 12].map(skillWeight)).toEqual([0, 0.12, 0.6, 0.6]);
  });
});

describe("verdictFor", () => {
  it("labels scores in bands", () => {
    expect(verdictFor(80)).toBe("Strong match");
    expect(verdictFor(60)).toBe("Good match");
    expect(verdictFor(40)).toBe("Partial match");
    expect(verdictFor(10)).toBe("Weak match");
  });
});
