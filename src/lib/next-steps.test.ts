import { describe, expect, it } from "vitest";
import type { CoverageStatus, MatchResult } from "./match";
import { nextSteps } from "./next-steps";

/** A match with these skills, and one requirement for each status. */
function match(change: Partial<MatchResult>, statuses: CoverageStatus[] = ["strong"]): MatchResult {
  return {
    score: 60,
    verdict: "Good match",
    skillScore: 100,
    semanticScore: 60,
    matchedSkills: ["React", "CSS", "HTML", "Jest", "Figma"],
    missingSkills: [],
    extraSkills: [],
    sentences: [],
    requirements: statuses.map((status, i) => ({ requirement: `Requirement ${i + 1}.`, similarity: 0.5, status, evidence: null })),
    ...change,
  };
}
const titles = (...args: Parameters<typeof nextSteps>) => nextSteps(...args).map((step) => step.title);

describe("nextSteps", () => {
  it("puts skills before requirements, and requirements before wording", () => {
    const steps = nextSteps(match({ missingSkills: ["AWS", "Docker"] }, ["gap", "partial", "strong"]), []);
    expect(steps.map((step) => step.target)).toEqual(["skills", "requirements", "rewrite"]);
    expect(steps[0].detail).toContain("2 skills your résumé doesn't mention, namely AWS and Docker.");
    expect(steps[1].detail).toBe("Nothing on your résumé shows “Requirement 1” yet.");
    expect(steps[2].detail).toContain("One requirement is only partly shown.");
  });

  it("names a few of a long list", () => {
    const [skills, requirements] = nextSteps(match({ missingSkills: ["AWS", "Docker", "Go", "Rust"] }, ["gap", "gap"]), []);
    expect(skills.detail).toContain("4 skills your résumé doesn't mention, such as AWS, Docker and Go.");
    expect(requirements.detail).toContain("2 of the 2 requirements yet, for example “Requirement 1”.");
  });

  it("asks for unknown skills first when the job names few that we know", () => {
    expect(titles(match({ matchedSkills: [], missingSkills: ["SQL"] }), ["LMS", "HRIS"])).toEqual([
      "Add the skills we don't know",
      "Name the skills you have",
    ]);
    expect(titles(match({}), ["LMS"])).toEqual([]); // enough known skills to go by
  });

  it("says so when the job doesn't seem to fit, and never gives more than three steps", () => {
    const steps = nextSteps(match({ verdict: "Weak match", missingSkills: ["SQL"] }, ["gap", "gap", "partial"]), []);
    expect(steps).toHaveLength(3);
    expect(steps[0]).toMatchObject({ target: "form", title: "Check that this job suits you" });
    expect(steps[0].detail).toContain("clearly shows 0 of its 3 requirements");
  });

  it("shortens a long requirement between words", () => {
    const result = match({}, ["gap"]);
    result.requirements[0].requirement = `Experience with ${"very ".repeat(20)}long lines`;
    expect(nextSteps(result, [])[0].detail).toMatch(/“Experience with (?:very )+very…” yet\.$/);
  });

  it("has nothing left to say about a résumé that shows everything", () => {
    expect(nextSteps(match({}, ["strong", "strong"]), [])).toEqual([]);
  });
});
