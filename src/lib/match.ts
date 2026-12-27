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

/** The same comparison from the résumé's side. */
export interface SentenceResult {
  sentence: string;
  /** Cosine similarity to the closest requirement (-1 to 1). */
  similarity: number;
  status: CoverageStatus;
  /** The requirement that comes closest to this sentence. */
  requirement: string | null;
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
  /** What each résumé sentence does for this job. */
  sentences: SentenceResult[];
}

/**
 * Similarity cut-offs for the all-MiniLM-L6-v2 model, tuned by hand on real
 * résumés and job posts. Unrelated sentences land around 0.1–0.2; a sentence
 * that clearly shows the same experience lands around 0.5 and above.
 */
export const THRESHOLDS = {
  strong: 0.5,
  partial: 0.35,
  /** Below this, two sentences have nothing to do with each other. From here up to "partial" it's hard to say. */
  unrelated: 0.2,
  /** Similarity that counts as 0% coverage. */
  floor: 0.15,
  /** Similarity that counts as 100% coverage. */
  ceiling: 0.6,
} as const;

/** The most that skills can weigh in the overall score. The rest comes from sentence coverage. */
const SKILL_WEIGHT = 0.6;
/** A job that names fewer known skills than this says too little: one shared word would decide the score. */
export const ENOUGH_SKILLS = 5;

/** How much the skills weigh for a job that names this many of them, from 0 to 0.6. */
export const skillWeight = (count: number) => SKILL_WEIGHT * Math.min(1, count / ENOUGH_SKILLS);

/** How a résumé is cut into the sentences that get compared. */
export const RESUME_CHUNKS = { minWords: 3 };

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

/** The candidate most similar to `vector`. The index is -1 when there is none. */
function closest(vector: number[], candidates: number[][]): { index: number; similarity: number } {
  let best = { index: -1, similarity: -1 };
  candidates.forEach((candidate, index) => {
    const similarity = cosineSimilarity(vector, candidate);
    if (similarity > best.similarity) best = { index, similarity };
  });
  return best;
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

/** The part of a match that depends on skills named in both texts, and not on the AI model. */
type SkillCheck = Omit<MatchResult, "semanticScore" | "requirements" | "sentences">;

/** Compare the skills the texts name, and blend that with the sentence coverage into the overall score. */
export function checkSkills(
  resumeText: string,
  jobText: string,
  semanticScore: number,
  ownSkills: string[] = [],
): SkillCheck {
  const jobSkills = findSkills(jobText, ownSkills);
  const resumeSkills = new Set(findSkills(resumeText, ownSkills));
  const matchedSkills = jobSkills.filter((s) => resumeSkills.has(s));
  const missingSkills = jobSkills.filter((s) => !resumeSkills.has(s));
  const extraSkills = [...resumeSkills].filter((s) => !jobSkills.includes(s));
  const skillScore = jobSkills.length > 0 ? Math.round((matchedSkills.length / jobSkills.length) * 100) : null;

  const weight = skillWeight(jobSkills.length);
  const score = Math.round(weight * (skillScore ?? 0) + (1 - weight) * semanticScore);

  return { score, verdict: verdictFor(score), skillScore, matchedSkills, missingSkills, extraSkills };
}

export async function analyzeMatch(resumeText: string, jobText: string, embed: Embedder): Promise<MatchResult> {
  const requirements = extractRequirements(jobText);
  if (requirements.length === 0) {
    throw new MatchInputError("Couldn't find any requirements in the job post. Paste all of its text.");
  }
  const resumeChunks = splitIntoChunks(resumeText, RESUME_CHUNKS);
  if (resumeChunks.length === 0) {
    throw new MatchInputError("Couldn't find any sentences in the résumé. Check that its text was read correctly.");
  }

  const vectors = await embed([...requirements, ...resumeChunks]);
  const requirementVectors = vectors.slice(0, requirements.length);
  const resumeVectors = vectors.slice(requirements.length);

  const requirementResults: RequirementResult[] = requirements.map((requirement, i) => {
    const { index, similarity } = closest(requirementVectors[i], resumeVectors);
    return { requirement, similarity, status: statusFor(similarity), evidence: resumeChunks[index] ?? null };
  });
  const sentenceResults: SentenceResult[] = resumeChunks.map((sentence, i) => {
    const { index, similarity } = closest(resumeVectors[i], requirementVectors);
    return { sentence, similarity, status: statusFor(similarity), requirement: requirements[index] ?? null };
  });

  const coverage =
    requirementResults.reduce(
      (sum, r) => sum + clamp01((r.similarity - THRESHOLDS.floor) / (THRESHOLDS.ceiling - THRESHOLDS.floor)),
      0,
    ) / requirementResults.length;
  const semanticScore = Math.round(coverage * 100);

  return {
    ...checkSkills(resumeText, jobText, semanticScore),
    semanticScore,
    requirements: requirementResults,
    sentences: sentenceResults,
  };
}
