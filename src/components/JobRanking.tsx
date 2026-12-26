import { commonGaps, type RankedJob } from "@/lib/compare";
import { tone } from "./ScoreSummary";

interface Props {
  /** Best match first. */
  jobs: RankedJob[];
  /** The number of the job whose details are on screen. */
  shown: number;
  onShow: (jobNumber: number) => void;
}

function summary({ number, match }: RankedJob): string {
  const skillCount = match.matchedSkills.length + match.missingSkills.length;
  const parts = [`Job ${number}`, match.verdict];
  if (skillCount > 0) parts.push(`${match.matchedSkills.length} of ${skillCount} skills`);
  return parts.join(" · ");
}

export function JobRanking({ jobs, shown, onShow }: Props) {
  const gaps = commonGaps(jobs).slice(0, 6);
  return (
    <section aria-labelledby="ranking-heading" className="card">
      <h2 id="ranking-heading" className="text-lg font-semibold">
        Which job fits best
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Best match first. <span className="print:hidden">Pick a job to see its details below.</span>
      </p>

      <ol className="mt-4 space-y-2">
        {jobs.map((job) => (
          <li key={job.number}>
            <button
              type="button"
              aria-pressed={job.number === shown}
              onClick={() => onShow(job.number)}
              className={`flex w-full items-center gap-4 rounded-xl border p-3 text-left transition-colors ${
                job.number === shown
                  ? "border-zinc-900 bg-zinc-50 dark:border-zinc-300 dark:bg-zinc-800/60"
                  : "border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/60"
              }`}
            >
              <span className={`w-10 shrink-0 text-center text-2xl font-semibold tabular-nums ${tone(job.match.score).text}`}>
                {job.match.score}
              </span>
              <span className="min-w-0">
                <span className="line-clamp-2 font-medium">{job.title}</span>
                <span className="block text-sm text-zinc-600 dark:text-zinc-400">{summary(job)}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      {gaps.length > 0 && (
        <p className="mt-4 text-sm wrap-anywhere text-zinc-600 dark:text-zinc-400">
          <span className="font-medium text-zinc-900 dark:text-zinc-100">Missing skills that come up most:</span>{" "}
          {gaps.map(({ skill, count }) => `${skill} (${count} jobs)`).join(", ")}
        </p>
      )}
    </section>
  );
}
