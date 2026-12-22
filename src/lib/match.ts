import { findSkills } from "./skills";
import { extractRequirements, splitIntoChunks } from "./text";

/** Turns texts into vectors. In the browser this is a small AI model; in tests, a fake. */
export type Embedder = (texts: string[]) => Promise<number[][]>;

export type CoverageStatus = "strong" | "partial" | "gap";

export interface RequirementResult {
  requirement: string;
  /** Cosine similarity to the closest résumé sentence (-1 to 1). */
  similarity: number;
  status: CoverageStatus;
  /** The résumé sentence that comes closest to this requirement. */
  evidence: string | null;
}

export interface MatchResult {
  /** Overall match, 0–100. */
  score: number;
  verdict: string;
  /** Share of the job's listed skills found in the résumé, 0–100; null if the job names none we know. */
  skillScore: number | null;
  /** How well the résumé's sentences cover the job's requirement sentences, 0–100. */
  semanticScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  /** Skills on the résumé that the job doesn't ask for. */
  extraSkills: string[];
  requirements: RequirementResult[];
}

/**
 * Similarity cut-offs for the all-MiniLM-L6-v2 model, tuned by hand on real
 * résumés and job posts. Unrelated sentences land around 0.1–0.2; a sentence
 * that clearly shows the same experience lands around 0.5 and above.
 */
export const THRESHOLDS = {
  strong: 0.5,
  partial: 0.35,
  /** Similarity that counts as 0% coverage. */
  floor: 0.15,
  /** Similarity that counts as 100% coverage. */
  ceiling: 0.6,
} as const;

/** Weight of the skill score in the overall score; the rest comes from sentence coverage. */
const SKILL_WEIGHT = 0.6;

export class MatchInputError extends Error {}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export function verdictFor(score: number): string {
  if (score >= 75) return "Strong match";
  if (score >= 55) return "Good match";
  if (score >= 35) return "Partial match";
  return "Weak match";
}

function statusFor(similarity: number): CoverageStatus {
  if (similarity >= THRESHOLDS.strong) return "strong";
  if (similarity >= THRESHOLDS.partial) return "partial";
  return "gap";
}

export async function analyzeMatch(resumeText: string, jobText: string, embed: Embedder): Promise<MatchResult> {
  const requirements = extractRequirements(jobText);
  if (requirements.length === 0) {
    throw new MatchInputError("Couldn't find any requirements in the job description. Paste the full job post.");
  }
  const resumeChunks = splitIntoChunks(resumeText, { minWords: 3 });
  if (resumeChunks.length === 0) {
    throw new MatchInputError("Couldn't find any sentences in the résumé. Check that its text was read correctly.");
  }

  const vectors = await embed([...requirements, ...resumeChunks]);
  const requirementVectors = vectors.slice(0, requirements.length);
  const resumeVectors = vectors.slice(requirements.length);

  const requirementResults: RequirementResult[] = requirements.map((requirement, i) => {
    let best = -1;
    let bestIndex = -1;
    resumeVectors.forEach((vector, j) => {
      const similarity = cosineSimilarity(requirementVectors[i], vector);
      if (similarity > best) {
        best = similarity;
        bestIndex = j;
      }
    });
    return {
      requirement,
      similarity: best,
      status: statusFor(best),
      evidence: bestIndex >= 0 ? resumeChunks[bestIndex] : null,
    };
  });

  const coverage =
    requirementResults.reduce(
      (sum, r) => sum + clamp01((r.similarity - THRESHOLDS.floor) / (THRESHOLDS.ceiling - THRESHOLDS.floor)),
      0,
    ) / requirementResults.length;
  const semanticScore = Math.round(coverage * 100);

  const jobSkills = findSkills(jobText);
  const resumeSkills = new Set(findSkills(resumeText));
  const matchedSkills = jobSkills.filter((s) => resumeSkills.has(s));
  const missingSkills = jobSkills.filter((s) => !resumeSkills.has(s));
  const extraSkills = [...resumeSkills].filter((s) => !jobSkills.includes(s));
  const skillScore = jobSkills.length > 0 ? Math.round((matchedSkills.length / jobSkills.length) * 100) : null;

  const score =
    skillScore === null ? semanticScore : Math.round(SKILL_WEIGHT * skillScore + (1 - SKILL_WEIGHT) * semanticScore);

  return {
    score,
    verdict: verdictFor(score),
    skillScore,
    semanticScore,
    matchedSkills,
    missingSkills,
    extraSkills,
    requirements: requirementResults,
  };
}
