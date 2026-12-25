"use client";

import { useId, useRef, useState } from "react";
import { MAX_JOBS } from "@/lib/compare";
import { PillButton } from "./PillButton";

interface Props {
  jobs: string[];
  onChange: (jobs: string[]) => void;
  /** True while an analysis runs, when jobs can't be added or removed. */
  busy: boolean;
}

/** The job post box. With more than one job, buttons above it switch between them. */
export function JobsCard({ jobs, onChange, busy }: Props) {
  const [picked, setPicked] = useState(0);
  const active = Math.min(picked, jobs.length - 1); // the list can get shorter, for example after Clear
  const box = useRef<HTMLTextAreaElement>(null);
  const boxId = useId();

  function addJob() {
    onChange([...jobs, ""]);
    setPicked(jobs.length);
    requestAnimationFrame(() => box.current?.focus());
  }

  return (
    <div className="card flex flex-col">
      <div className="mb-3 flex min-h-10 flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <label htmlFor={boxId} className="text-lg font-semibold">
          Job description
        </label>
        <div className="flex flex-wrap items-center gap-1.5">
          {jobs.length > 1 && (
            <div role="group" aria-label="Choose a job" className="flex flex-wrap gap-1.5">
              {jobs.map((_, i) => (
                <PillButton key={i} pressed={i === active} onClick={() => setPicked(i)}>
                  Job {i + 1}
                </PillButton>
              ))}
            </div>
          )}
          {jobs.length < MAX_JOBS && (
            <button
              type="button"
              className={jobs.length > 1 ? "btn-secondary px-3 py-1" : "btn-secondary"}
              onClick={addJob}
              disabled={busy}
            >
              {jobs.length > 1 ? "+ Add" : "Add another job"}
            </button>
          )}
        </div>
      </div>
      {/* The key gives each job its own box, so scrolling and undo don't carry over from the last one. */}
      <textarea
        key={active}
        ref={box}
        id={boxId}
        value={jobs[active]}
        onChange={(event) => onChange(jobs.map((job, i) => (i === active ? event.target.value : job)))}
        placeholder="Paste the full job post, including the requirements."
        className="field min-h-72 flex-1"
        spellCheck={false}
      />
      <div className="mt-2 flex items-start justify-between gap-3 text-xs text-zinc-500">
        <p>Paste the whole post. “About us” and “Benefits” are skipped.</p>
        {jobs.length > 1 && (
          <button
            type="button"
            className="link shrink-0"
            onClick={() => onChange(jobs.filter((_, i) => i !== active))}
            disabled={busy}
          >
            Remove job {active + 1}
          </button>
        )}
      </div>
    </div>
  );
}
