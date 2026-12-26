import type { MatchResult } from "@/lib/match";

/** Colours for a score, from green for a strong match to red for a weak one. */
export function tone(score: number) {
  if (score >= 75) return { ring: "stroke-emerald-500", text: "text-emerald-700 dark:text-emerald-400", bar: "bg-emerald-500" };
  if (score >= 55) return { ring: "stroke-lime-500", text: "text-lime-700 dark:text-lime-400", bar: "bg-lime-500" };
  if (score >= 35) return { ring: "stroke-amber-500", text: "text-amber-700 dark:text-amber-400", bar: "bg-amber-500" };
  return { ring: "stroke-rose-500", text: "text-rose-700 dark:text-rose-400", bar: "bg-rose-500" };
}

function ScoreRing({ score }: { score: number }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="relative h-36 w-36 shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="10" className="stroke-zinc-200 dark:stroke-zinc-800" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
          className={`${tone(score).ring} transition-[stroke-dashoffset] duration-700`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-semibold tabular-nums">{score}</span>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">out of 100</span>
      </div>
    </div>
  );
}

function SubScore({ label, value, detail }: { label: string; value: number | null; detail: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums text-zinc-600 dark:text-zinc-400">{value === null ? "n/a" : `${value}%`}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div className={`h-full rounded-full ${tone(value ?? 0).bar}`} style={{ width: `${value ?? 0}%` }} />
      </div>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{detail}</p>
    </div>
  );
}

export function ScoreSummary({ result, jobTitle }: { result: MatchResult; jobTitle?: string }) {
  const skillCount = result.matchedSkills.length + result.missingSkills.length;
  const strong = result.requirements.filter((r) => r.status === "strong").length;
  return (
    <section aria-labelledby="score-heading" className="card flex flex-col gap-6 sm:flex-row sm:items-center">
      <ScoreRing score={result.score} />
      <div className="flex-1 space-y-4">
        <div>
          {jobTitle && <p className="mb-1 text-sm font-medium wrap-anywhere text-zinc-600 dark:text-zinc-400">{jobTitle}</p>}
          <h2 id="score-heading" className={`text-2xl font-semibold ${tone(result.score).text}`}>
            {result.verdict}
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {result.skillScore === null
              ? "Based on how closely your experience matches each requirement."
              : "60% from skills the job names, 40% from how closely your experience matches each requirement."}
          </p>
        </div>
        <SubScore
          label="Skills"
          value={result.skillScore}
          detail={
            skillCount > 0
              ? `${result.matchedSkills.length} of the ${skillCount} skills in the job post appear on your résumé.`
              : "The job post doesn't name any skills we recognise."
          }
        />
        <SubScore
          label="Experience coverage"
          value={result.semanticScore}
          detail={`${strong} of ${result.requirements.length} requirements have strong evidence on your résumé.`}
        />
      </div>
    </section>
  );
}
