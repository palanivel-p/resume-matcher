import { commonGaps, type RankedJob } from "@/lib/compare";
import { tone } from "./ScoreRing";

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
    <section aria-labelledby="ranking-heading">
      <h2 id="ranking-heading" className="text-lg font-bold">
        Which job fits best
      </h2>
      <ol className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-1 print:gap-2">
        {jobs.map((job) => (
          <li key={job.number}>
            <button
              type="button"
              aria-pressed={job.number === shown}
              onClick={() => onShow(job.number)}
              className={`flex h-full w-full items-start gap-3.5 rounded-2xl border-2 bg-paper p-4 text-left transition-colors print:p-3 ${
                job.number === shown ? "border-brand" : "border-line hover:border-edge"
              }`}
            >
              <span className={`min-w-9 shrink-0 text-center text-3xl leading-8 font-extrabold tabular-nums ${tone(job.match.score).text}`}>
                {job.match.score}
              </span>
              <span className="min-w-0">
                <span className="line-clamp-2 font-semibold wrap-anywhere print:line-clamp-none">{job.title}</span>
                <span className="mt-0.5 block text-sm text-soft">{summary(job)}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      {gaps.length > 0 && (
        <p className="mt-3 text-sm wrap-anywhere text-soft">
          <span className="font-semibold text-ink">Missing skills that come up most:</span>{" "}
          {gaps.map(({ skill, count }) => `${skill} (${count} jobs)`).join(", ")}
        </p>
      )}
    </section>
  );
}
