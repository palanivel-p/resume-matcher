"use client";

import { useEffect, useEffectEvent, useId, useRef, useState, type FormEvent } from "react";
import { rankJobs, type RankedJob } from "@/lib/compare";
import {
  EMPTY_DRAFT,
  findProblem,
  isEmptyDraft,
  isReady,
  isSameText,
  loadDraft,
  saveDraft,
  type Draft,
  type Problem,
} from "@/lib/draft";
import { embedInBrowser, prepareEmbedder, prepareModel, type EmbedProgress } from "@/lib/embedder";
import { MatchInputError } from "@/lib/match";
import { takeLostReport } from "@/lib/report-step";
import { SAMPLE_JOBS, SAMPLE_RESUME } from "@/lib/sample";
import { Icon, Spinner } from "./Icon";
import { JobsStep } from "./JobsStep";
import { ResumeStep } from "./ResumeStep";

const SAMPLE: Draft = { resume: SAMPLE_RESUME, jobs: SAMPLE_JOBS, fileName: null };

interface Progress {
  /** The job being compared, counting from 1. */
  job: number;
  jobCount: number;
  model: EmbedProgress | null;
}

function describeProgress({ job, jobCount, model }: Progress): { text: string; percent: number | null } {
  if (!model) return { text: "Starting the AI…", percent: null };
  if (model.stage === "download") {
    return { text: "Getting the AI ready. This 23 MB download happens only once.", percent: Math.round(model.percent) };
  }
  return {
    text: `Comparing your résumé with ${jobCount > 1 ? `job ${job} of ${jobCount}` : "the job"}…`,
    percent: Math.round(((job - 1 + model.done / model.total) / jobCount) * 100),
  };
}

function ProgressBar({ progress }: { progress: Progress }) {
  const { text, percent } = describeProgress(progress);
  return (
    <div className="max-w-md">
      <p className="text-sm font-medium">{text}</p>
      <div
        role="progressbar"
        aria-label="Progress"
        aria-valuenow={percent ?? undefined}
        className="mt-2 h-2 overflow-hidden rounded-full bg-line"
      >
        <div
          className={`h-full rounded-full bg-brand transition-[width] ${percent === null ? "w-1/4 animate-pulse" : ""}`}
          style={percent === null ? undefined : { width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

interface Props {
  /** What's in the boxes at first. */
  start: Draft;
  /** The texts that the report below the form is for. Null when there's no report below. */
  checked: Draft | null;
  onResults: (checked: Draft, jobs: RankedJob[]) => void;
  /** Called when the visitor starts over. */
  onClear: () => void;
}

/** The form: a résumé, one or more job posts, and the button that compares them. */
export function InputCard({ start, checked, onResults, onClear }: Props) {
  const [draft, setDraft] = useState(start);
  const [job, setJob] = useState(0); // the job whose text is in the box
  const [progress, setProgress] = useState<Progress | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** What was in the boxes before they were cleared, in case that was a mistake. */
  const [cleared, setCleared] = useState<Draft | null>(null);
  const resumeId = useId();
  const jobId = useId();
  const busy = progress !== null;
  const isGone = useRef(false); // this form has been replaced by a new one, so nobody waits for its results
  const jobCount = draft.jobs.filter((text) => text.trim()).length;

  useEffect(() => {
    isGone.current = false;
    prepareEmbedder();
    return () => {
      isGone.current = true;
    };
  }, []);

  /** After a reload, brings back what was typed, and the report if that was open. */
  const restore = useEffectEvent(() => {
    const saved = loadDraft();
    if (!saved || !isEmptyDraft(draft)) return;
    setDraft(saved);
    if (!findProblem(saved) && takeLostReport()) void check(saved);
  });
  // Only the browser has the saved text, so this can't be part of the first render.
  useEffect(() => {
    const timer = setTimeout(() => restore());
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (draft === EMPTY_DRAFT || draft.resume === SAMPLE.resume) return;
    const timer = setTimeout(() => saveDraft(draft), 300);
    return () => clearTimeout(timer);
  }, [draft]);

  // The model is a big download, so it waits until someone has clearly come to use the page.
  const hasText = isReady(draft.resume) || draft.jobs.some(isReady);
  useEffect(() => {
    if (hasText) prepareModel();
  }, [hasText]);

  function change(part: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...part }));
    setProblem(null);
    setCleared(null);
  }

  function focusOn(box: Problem["box"]) {
    if (box !== "resume") setJob(box);
    requestAnimationFrame(() => document.getElementById(box === "resume" ? resumeId : jobId)?.focus());
  }

  async function check(input: Draft) {
    const found = findProblem(input);
    setProblem(found);
    setError(null);
    setCleared(null);
    if (found) return focusOn(found.box);

    const jobs = input.jobs.filter((text) => text.trim()); // without empty boxes, so the numbers match the results
    const total = jobs.length;
    setDraft({ ...input, jobs });
    setProgress({ job: 1, jobCount: total, model: null });
    try {
      const ranked = await rankJobs(input.resume, jobs, (texts, number) =>
        embedInBrowser(texts, (model) => setProgress({ job: number, jobCount: total, model })),
      );
      if (!isGone.current) onResults({ ...input, jobs }, ranked);
    } catch (error) {
      // MatchInputError messages are written for the user; anything else gets a generic hint.
      setError(
        error instanceof MatchInputError
          ? error.message
          : `The check failed${error instanceof Error ? ` (${error.message})` : ""}. Check your connection, then reload the page and try again. Your text will still be here.`,
      );
    } finally {
      setProgress(null);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void check(draft);
  }

  function clear() {
    setCleared(draft);
    setDraft({ ...EMPTY_DRAFT });
    saveDraft(EMPTY_DRAFT);
    setJob(0);
    setProblem(null);
    setError(null);
    onClear();
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Résumé and job posts"
      aria-busy={busy}
      data-editing={checked ? true : undefined}
      className="group/form card p-0 shadow-lg shadow-ink/5"
    >
      <div className="grid lg:grid-cols-2">
        <ResumeStep
          id={resumeId}
          text={draft.resume}
          fileName={draft.fileName}
          isDone={isReady(draft.resume)}
          problem={problem?.box === "resume" ? problem.message : null}
          busy={busy}
          onChange={change}
        />
        <JobsStep
          id={jobId}
          jobs={draft.jobs}
          active={job}
          isDone={jobCount > 0 && draft.jobs.every((text) => !text.trim() || isReady(text))}
          problem={problem && problem.box !== "resume" ? problem.message : null}
          busy={busy}
          onPick={setJob}
          onChange={(jobs) => change({ jobs })}
        />
      </div>

      <div className="flex flex-col gap-4 rounded-b-2xl border-t border-line bg-sunken p-5 sm:px-6 lg:flex-row-reverse lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row-reverse sm:justify-end lg:justify-start">
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? (
              <>
                <Spinner /> Checking…
              </>
            ) : (
              <>
                {jobCount > 1 ? `Compare ${jobCount} jobs` : checked ? "Check again" : "Check my match"} <Icon name="arrow" />
              </>
            )}
          </button>
          {isEmptyDraft(draft) ? (
            <button type="button" className="btn-secondary min-h-11" onClick={() => check(SAMPLE)} disabled={busy}>
              See an example
            </button>
          ) : (
            <button type="button" className="btn-ghost" onClick={clear} disabled={busy}>
              Clear
            </button>
          )}
        </div>

        <div aria-live="polite" className="min-w-0 flex-1 text-sm text-soft">
          {progress ? (
            <ProgressBar progress={progress} />
          ) : error ? (
            <p className="flex gap-2 font-medium text-miss">
              <Icon name="alert" /> {error}
            </p>
          ) : cleared ? (
            <p>
              Everything is cleared.{" "}
              <button type="button" className="link" onClick={() => change(cleared)}>
                Undo
              </button>
            </p>
          ) : checked && !isSameText(checked, draft) ? (
            <p className="flex gap-2">
              <Icon name="alert" /> You&apos;ve changed the text. Check again to update the report below.
            </p>
          ) : (
            <p className="flex gap-2">
              <Icon name="lock" /> Your résumé is checked on this device. It isn&apos;t uploaded.
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
