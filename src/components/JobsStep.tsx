"use client";

import { MAX_JOBS } from "@/lib/compare";
import { Icon } from "./Icon";
import { BoxProblem, StepTitle } from "./StepTitle";

interface Props {
  /** The id of the text box. */
  id: string;
  jobs: string[];
  /** The place of the job that's in the box. */
  active: number;
  isDone: boolean;
  problem: string | null;
  /** True while a check runs, when jobs can't be added or removed. */
  busy: boolean;
  onPick: (index: number) => void;
  onChange: (jobs: string[]) => void;
}

/** Step 2: the job post. With more than one job, buttons above the box switch between them. */
export function JobsStep({ id, jobs, active, isDone, problem, busy, onPick, onChange }: Props) {
  const shown = Math.min(active, jobs.length - 1); // the list can get shorter, for example when it's cleared
  const problemId = `${id}-problem`;

  function add() {
    onChange([...jobs, ""]);
    onPick(jobs.length);
    requestAnimationFrame(() => document.getElementById(id)?.focus());
  }

  return (
    <div className="flex flex-col border-t border-line p-5 sm:p-6 lg:border-t-0 lg:border-l">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StepTitle step={2} isDone={isDone} htmlFor={id}>
          The job post
        </StepTitle>
        {jobs.length < MAX_JOBS && (
          <button type="button" className="btn-ghost -my-1.5 -mr-3 text-brand" onClick={add} disabled={busy}>
            <Icon name="plus" className="size-4" /> {jobs.length > 1 ? "Add a job" : "Compare another job"}
          </button>
        )}
      </div>

      {jobs.length > 1 && (
        <div role="group" aria-label="Choose a job" className="mt-4 flex flex-wrap gap-1.5">
          {jobs.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={i === shown}
              onClick={() => onPick(i)}
              className={`min-h-9 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                i === shown ? "bg-brand text-on-brand" : "bg-brand-soft text-brand-strong hover:text-brand"
              }`}
            >
              Job {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* The key gives each job its own box, so scrolling and undo don't carry over from the last one. */}
      <textarea
        key={shown}
        id={id}
        value={jobs[shown]}
        onChange={(event) => onChange(jobs.map((job, i) => (i === shown ? event.target.value : job)))}
        placeholder="Paste the whole job post here, including the requirements."
        className="field mt-4 min-h-44 flex-1 resize-y group-data-editing/form:min-h-80"
        spellCheck={false}
        aria-invalid={problem !== null}
        aria-describedby={problem ? problemId : undefined}
      />
      {problem && <BoxProblem id={problemId}>{problem}</BoxProblem>}
      {jobs.length > 1 && (
        <button
          type="button"
          className="link mt-2 self-end text-sm"
          onClick={() => onChange(jobs.filter((_, i) => i !== shown))}
          disabled={busy}
        >
          Remove job {shown + 1}
        </button>
      )}
    </div>
  );
}
