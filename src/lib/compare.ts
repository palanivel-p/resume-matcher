import { analyzeMatch, checkSkills, MatchInputError, type MatchResult } from "./match";
import { extractRequirements, jobTitle } from "./text";

export const MAX_JOBS = 5;

export interface RankedJob {
  /** The job's place in the form: Job 1, Job 2 and so on. */
  number: number;
  title: string;
  /** The job post. */
  text: string;
  match: MatchResult;
}

/** Best match first. Jobs with the same score stay in the order of the form. */
const rank = (jobs: RankedJob[]) => jobs.sort((a, b) => b.match.score - a.match.score || a.number - b.number);

/**
 * Score one résumé against several job posts, best match first. Jobs are analysed one at a time
 * and don't share anything, so each gets the same score as it would on its own.
 */
export async function rankJobs(
  resumeText: string,
  jobTexts: string[],
  embed: (texts: string[], jobNumber: number) => Promise<number[][]>,
): Promise<RankedJob[]> {
  // Check all jobs first, so nobody waits for the good ones only to be told about a bad one.
  const unreadable = jobTexts.findIndex((text) => extractRequirements(text).length === 0);
  if (unreadable >= 0 && jobTexts.length > 1) {
    throw new MatchInputError(`Couldn't find any requirements in job ${unreadable + 1}. Paste the full job post.`);
  }

  const ranked: RankedJob[] = [];
  for (const [i, text] of jobTexts.entries()) {
    const number = i + 1;
    const match = await analyzeMatch(resumeText, text, (texts) => embed(texts, number));
    ranked.push({ number, title: jobTitle(text) ?? `Job ${number}`, text, match });
  }
  return rank(ranked);
}

/**
 * The same jobs with a visitor's own skills counted as well, ranked again. This is instant, because
 * the AI model's part stays the same.
 */
export function withOwnSkills(resumeText: string, jobs: RankedJob[], ownSkills: string[]): RankedJob[] {
  return rank(
    jobs.map((job) => ({
      ...job,
      match: { ...job.match, ...checkSkills(resumeText, job.text, job.match.semanticScore, ownSkills) },
    })),
  );
}

/** Skills the résumé lacks and more than one job asks for, most wanted first. */
export function commonGaps(jobs: RankedJob[]): { skill: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const { match } of jobs) {
    for (const skill of match.missingSkills) counts.set(skill, (counts.get(skill) ?? 0) + 1);
  }
  return Array.from(counts, ([skill, count]) => ({ skill, count }))
    .filter(({ count }) => count > 1)
    .sort((a, b) => b.count - a.count);
}
