import { ENOUGH_SKILLS, type MatchResult } from "./match";

/** The parts of the report below the score. */
export type ReportSection = "skills" | "requirements" | "resume" | "rewrite";

export interface NextStep {
  title: string;
  detail: string;
  /** Where to do it: a part of the report, or the form with the résumé and the jobs. */
  target: ReportSection | "form";
  /** The words on the button that goes there. */
  action: string;
}

const MAX_STEPS = 3;
const join = new Intl.ListFormat("en-GB");

/** "Docker", "Docker and AWS", or the first three of a longer list. */
const examples = (names: string[]) => join.format(names.slice(0, 3));

/** A requirement short enough to quote in a sentence. */
function quote(requirement: string, maxLength = 70): string {
  const text = requirement.replace(/[.;,]+$/, "");
  if (text.length <= maxLength) return `“${text}”`;
  return `“${text.slice(0, maxLength).replace(/\s+\S*$/, "")}…”`;
}

/**
 * What would help most for this job, in order. `suggestions` are names in the job post that look like
 * skills but don't count yet.
 */
export function nextSteps(match: MatchResult, suggestions: string[]): NextStep[] {
  const { missingSkills, matchedSkills, requirements } = match;
  const total = requirements.length;
  const gaps = requirements.filter((r) => r.status === "gap");
  const partial = requirements.filter((r) => r.status === "partial").length;
  const strong = requirements.filter((r) => r.status === "strong").length;
  const steps: NextStep[] = [];

  if (match.verdict === "Weak match") {
    steps.push({
      title: "Check that this job suits you",
      detail: `Your résumé clearly shows ${strong} of its ${total} requirements. If you have the experience, add it. If not, another job may fit better.`,
      target: "form",
      action: "Edit résumé or jobs",
    });
  }
  if (suggestions.length > 0 && matchedSkills.length + missingSkills.length < ENOUGH_SKILLS) {
    steps.push({
      title: "Add the skills we don't know",
      detail: `The job also seems to ask for ${examples(suggestions)}. Add them, and your score gets more exact.`,
      target: "skills",
      action: "Add skills",
    });
  }
  if (missingSkills.length > 0) {
    steps.push({
      title: "Name the skills you have",
      detail:
        missingSkills.length === 1
          ? `The job asks for ${missingSkills[0]}, and your résumé doesn't mention it. If you've used it, write it down.`
          : `The job asks for ${missingSkills.length} skills your résumé doesn't mention, ${
              missingSkills.length > 3 ? "such as" : "namely"
            } ${examples(missingSkills)}. Write down the ones you've used.`,
      target: "skills",
      action: "See missing skills",
    });
  }
  if (gaps.length > 0) {
    steps.push({
      title: gaps.length === 1 ? "Cover the missing requirement" : "Cover the missing requirements",
      detail:
        gaps.length === 1
          ? `Nothing on your résumé shows ${quote(gaps[0].requirement)} yet.`
          : `Nothing on your résumé shows ${gaps.length} of the ${total} requirements yet, for example ${quote(gaps[0].requirement)}.`,
      target: "requirements",
      action: "See what's missing",
    });
  }
  if (partial > 0) {
    steps.push({
      title: "Rewrite lines that come close",
      detail: `${partial === 1 ? "One requirement is" : `${partial} requirements are`} only partly shown. Say it in the job's own words, by yourself or with the AI.`,
      target: "rewrite",
      action: "Rewrite lines",
    });
  }
  return steps.slice(0, MAX_STEPS);
}
