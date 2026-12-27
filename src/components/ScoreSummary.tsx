import { skillWeight, type MatchResult } from "@/lib/match";
import { ScoreRing, tone } from "./ScoreRing";

function SubScore({ label, value, detail }: { label: string; value: number | null; detail: string }) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="text-soft">{detail}</span>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-line">
        <div className={`h-full rounded-full transition-[width] duration-700 ${tone(value ?? 0).bar}`} style={{ width: `${value ?? 0}%` }} />
      </div>
    </div>
  );
}

/** What the score is made of, in one sentence. */
function explain(skillCount: number): string {
  const skills = Math.round(skillWeight(skillCount) * 100);
  if (skills === 0) return "The job names no skills we know, so the score only goes by your experience.";
  const parts = `Skills make up ${skills}% of the score and experience ${100 - skills}%`;
  if (skills === Math.round(skillWeight(Infinity) * 100)) return `${parts}.`;
  return `${parts}, because the job names only ${skillCount} ${skillCount === 1 ? "skill" : "skills"} we know.`;
}

interface Props {
  result: MatchResult;
  jobTitle: string;
  /** How much the score has changed since the last check of the same job. 0 if it hasn't, or if there wasn't one. */
  change: number;
}

export function ScoreSummary({ result, jobTitle, change }: Props) {
  const skillCount = result.matchedSkills.length + result.missingSkills.length;
  const strong = result.requirements.filter((r) => r.status === "strong").length;
  return (
    <section aria-labelledby="score-heading">
      <div className="flex flex-col items-center gap-x-7 gap-y-4 text-center sm:flex-row sm:text-left">
        <ScoreRing score={result.score} className="size-40" />
        <div className="min-w-0">
          <h2 id="score-heading" className={`text-3xl font-extrabold tracking-tight ${tone(result.score).text}`}>
            {result.verdict}
          </h2>
          <p className="mt-1 wrap-anywhere">{jobTitle}</p>
          {change !== 0 && (
            <p className={`mt-2 font-semibold ${change > 0 ? "text-good" : "text-part"}`}>
              {change > 0 ? `Up ${change}` : `Down ${-change}`} since your last check
            </p>
          )}
        </div>
      </div>
      <div className="mt-6 space-y-4">
        <SubScore
          label="Skills"
          value={result.skillScore}
          detail={skillCount > 0 ? `${result.matchedSkills.length} of ${skillCount} on your résumé` : "None that we know"}
        />
        <SubScore
          label="Experience"
          value={result.semanticScore}
          detail={`${strong} of ${result.requirements.length} requirements clearly shown`}
        />
        <p className="text-sm text-faint">{explain(skillCount)}</p>
      </div>
    </section>
  );
}
