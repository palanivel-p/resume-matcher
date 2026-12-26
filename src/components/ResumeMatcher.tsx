"use client";

import { Activity, useEffect, useId, useMemo, useRef, useState, type DragEvent } from "react";
import { rankJobs, withOwnSkills, type RankedJob } from "@/lib/compare";
import { embedInBrowser, prepareEmbedder, prepareModel, type EmbedProgress } from "@/lib/embedder";
import { MatchInputError } from "@/lib/match";
import { loadOwnSkills, saveOwnSkills } from "@/lib/own-skills";
import { prepareForPdf } from "@/lib/pdf";
import { readResumeFile, RESUME_FILE_TYPES } from "@/lib/resume-file";
import { SAMPLE_JOBS, SAMPLE_RESUME } from "@/lib/sample";
import { extractBullets } from "@/lib/text";
import { JobRanking } from "./JobRanking";
import { JobsCard } from "./JobsCard";
import { OwnSkills } from "./OwnSkills";
import { ReportHeader } from "./ReportHeader";
import { RequirementsPanel } from "./RequirementsPanel";
import { ResumePanel } from "./ResumePanel";
import { RewritePanel } from "./RewritePanel";
import { ScoreSummary } from "./ScoreSummary";
import { SkillsPanel } from "./SkillsPanel";

const MIN_CHARS = 80;
const isLongEnough = (text: string) => text.trim().length >= MIN_CHARS;

interface Progress {
  /** The job being compared, counting from 1. */
  job: number;
  jobCount: number;
  model: EmbedProgress | null;
}

type Status =
  | { kind: "idle" }
  | { kind: "reading-file" }
  | { kind: "analyzing"; progress: Progress }
  | { kind: "error"; message: string };

interface Analysis {
  id: number;
  date: Date;
  /** The résumé these results are for. The box may have been edited since. */
  resume: string;
  /** The results before the visitor's own skills are counted. */
  jobs: RankedJob[];
  /** The number of the job whose details are on screen. Null means the best match. */
  shown: number | null;
  bullets: string[];
}

function progressText({ job, jobCount, model }: Progress): { text: string; percent: number | null } {
  if (!model) return { text: "Starting the AI model…", percent: null };
  if (model.stage === "download") {
    return { text: "Loading the AI model (a 23 MB download, first time only)…", percent: Math.round(model.percent) };
  }
  const target = jobCount > 1 ? `job ${job} of ${jobCount}` : "the job";
  return {
    text: `Comparing your résumé with ${target}… ${model.done} of ${model.total} sentences`,
    percent: Math.round(((job - 1 + model.done / model.total) / jobCount) * 100),
  };
}

export function ResumeMatcher() {
  const [resume, setResume] = useState("");
  const [jobs, setJobs] = useState([""]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  /** Skills the visitor added. Null until the first analysis needs them. */
  const [ownSkills, setOwnSkills] = useState<string[] | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const resumeId = useId();

  const filledJobs = jobs.filter((job) => job.trim());
  const shortJob = jobs.findIndex((job) => job.trim() && !isLongEnough(job));
  const busy = status.kind === "reading-file" || status.kind === "analyzing";
  const canAnalyze = !busy && isLongEnough(resume) && filledJobs.length > 0 && shortJob < 0;

  useEffect(() => prepareEmbedder(), []);

  // The model is a big download, so it waits until someone has clearly come to use the page.
  const hasText = isLongEnough(resume) || jobs.some(isLongEnough);
  useEffect(() => {
    if (hasText) prepareModel();
  }, [hasText]);

  function pickFile() {
    prepareForPdf();
    prepareModel();
    fileInput.current?.click();
  }

  async function loadFile(file: File) {
    setStatus({ kind: "reading-file" });
    try {
      setResume(await readResumeFile(file));
      setFileName(file.name);
      setStatus({ kind: "idle" });
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "Couldn't read that file." });
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (busy) return;
    const file = event.dataTransfer.files[0];
    if (file) void loadFile(file);
  }

  async function analyze() {
    const jobCount = filledJobs.length;
    setOwnSkills((current) => current ?? loadOwnSkills());
    setJobs(filledJobs); // drop boxes left empty, so the job numbers match the results
    setStatus({ kind: "analyzing", progress: { job: 1, jobCount, model: null } });
    try {
      const ranked = await rankJobs(resume, filledJobs, (texts, job) =>
        embedInBrowser(texts, (model) => setStatus({ kind: "analyzing", progress: { job, jobCount, model } })),
      );
      const date = new Date();
      setAnalysis((previous) => ({
        id: (previous?.id ?? 0) + 1,
        date,
        resume,
        jobs: ranked,
        shown: null,
        bullets: extractBullets(resume),
      }));
      setStatus({ kind: "idle" });
      requestAnimationFrame(() => results.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (error) {
      // MatchInputError messages are written for the user; anything else gets a generic hint.
      const message =
        error instanceof MatchInputError
          ? error.message
          : `The analysis failed${error instanceof Error ? ` (${error.message})` : ""}. Check your connection, then reload the page and try again.`;
      setStatus({ kind: "error", message });
    }
  }

  function changeOwnSkills(skills: string[]) {
    setOwnSkills(skills);
    saveOwnSkills(skills);
    // Another job can become the best match now. Keep showing the same one.
    setAnalysis((current) => current && { ...current, shown: shownJob?.number ?? null });
  }

  function loadSample() {
    setResume(SAMPLE_RESUME);
    setJobs(SAMPLE_JOBS);
    setFileName(null);
    setStatus({ kind: "idle" });
  }

  function clearAll() {
    setResume("");
    setJobs([""]);
    setFileName(null);
    setAnalysis(null);
    setStatus({ kind: "idle" });
  }

  const progress = status.kind === "analyzing" ? progressText(status.progress) : null;
  /** The jobs with the visitor's own skills counted, best match first. */
  const ranking = useMemo(
    () => (analysis ? withOwnSkills(analysis.resume, analysis.jobs, ownSkills ?? []) : []),
    [analysis, ownSkills],
  );
  const shownJob = ranking.find((job) => job.number === analysis?.shown) ?? ranking.at(0);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-2">
        <div
          className={`card flex flex-col transition-shadow ${dragging ? "ring-2 ring-zinc-900 dark:ring-zinc-100" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          {/* Both card headers share min-h-10 so the two text boxes line up. */}
          <div className="mb-3 flex min-h-10 items-center justify-between gap-3">
            <label htmlFor={resumeId} className="text-lg font-semibold">
              Your résumé
            </label>
            <button type="button" className="btn-secondary" onClick={pickFile} disabled={busy}>
              {status.kind === "reading-file" ? "Reading…" : "Upload PDF or Word"}
            </button>
            <input
              ref={fileInput}
              type="file"
              accept={RESUME_FILE_TYPES}
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = ""; // let the same file be picked again
                if (file) void loadFile(file);
              }}
            />
          </div>
          <textarea
            id={resumeId}
            value={resume}
            onChange={(event) => setResume(event.target.value)}
            placeholder="Paste your résumé here, or drop a PDF or Word file onto this box."
            className="field min-h-72 flex-1"
            spellCheck={false}
          />
          <p className="mt-2 text-xs text-zinc-500">
            {fileName ? `Read from ${fileName}. Check the text and fix anything that came out wrong. ` : ""}
            Read in your browser, never uploaded.
          </p>
        </div>

        <JobsCard jobs={jobs} onChange={setJobs} busy={busy} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-primary" onClick={analyze} disabled={!canAnalyze}>
          {status.kind === "analyzing"
            ? "Analysing…"
            : filledJobs.length > 1
              ? `Compare ${filledJobs.length} jobs`
              : "Analyse match"}
        </button>
        <button type="button" className="btn-secondary" onClick={loadSample} disabled={busy}>
          Try with sample data
        </button>
        {(resume || filledJobs.length > 0 || analysis) && (
          <button type="button" className="btn-ghost" onClick={clearAll} disabled={busy}>
            Clear
          </button>
        )}
        {!canAnalyze && !busy && (resume || filledJobs.length > 0) && (
          <span className="text-sm text-zinc-500">
            Add a little more text to {isLongEnough(resume) && jobs.length > 1 && shortJob >= 0 ? `job ${shortJob + 1}` : "both boxes"}{" "}
            to analyse.
          </span>
        )}
      </div>

      <div aria-live="polite">
        {progress && (
          <div className="max-w-xl">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">{progress.text}</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className={`h-full rounded-full bg-zinc-900 transition-[width] dark:bg-zinc-100 ${
                  progress.percent === null ? "w-1/3 animate-pulse" : ""
                }`}
                style={progress.percent === null ? undefined : { width: `${progress.percent}%` }}
              />
            </div>
          </div>
        )}
        {status.kind === "error" && (
          <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
            {status.message}
          </p>
        )}
      </div>

      {analysis && shownJob && (
        <div ref={results} className="report scroll-mt-6 space-y-6">
          <ReportHeader jobTitle={shownJob.title} date={analysis.date} />
          {ranking.length > 1 && (
            <JobRanking jobs={ranking} shown={shownJob.number} onShow={(shown) => setAnalysis({ ...analysis, shown })} />
          )}
          <div className="grid gap-6 lg:grid-cols-5 lg:grid-rows-[auto_1fr] print:block print:space-y-6">
            <div className="lg:col-span-3">
              <ScoreSummary result={shownJob.match} jobTitle={ranking.length > 1 ? shownJob.title : undefined} />
            </div>
            <div className="lg:col-span-2 lg:row-span-2">
              <SkillsPanel result={shownJob.match} />
            </div>
            <div className="lg:col-span-3 print:hidden">
              <OwnSkills
                jobText={shownJob.text}
                result={shownJob.match}
                skills={ownSkills ?? []}
                onChange={changeOwnSkills}
              />
            </div>
          </div>
          <RequirementsPanel key={`req-${analysis.id}`} result={shownJob.match} />
          <ResumePanel resume={analysis.resume} result={shownJob.match} />
          {/* Each job keeps its own panel, so looking at another job doesn't throw away finished rewrites. */}
          <div>
            {ranking.map((job) => (
              <Activity key={`rw-${analysis.id}-${job.number}`} mode={job === shownJob ? "visible" : "hidden"}>
                <RewritePanel
                  bullets={analysis.bullets}
                  requirements={job.match.requirements.map((r) => r.requirement)}
                  missingSkills={job.match.missingSkills}
                  ownSkills={ownSkills ?? []}
                />
              </Activity>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
