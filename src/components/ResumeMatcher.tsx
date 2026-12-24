"use client";

import { useId, useRef, useState, type DragEvent } from "react";
import { embedInBrowser, type EmbedProgress } from "@/lib/embedder";
import { analyzeMatch, MatchInputError, type MatchResult } from "@/lib/match";
import { readPdfText } from "@/lib/pdf";
import { SAMPLE_JOB, SAMPLE_RESUME } from "@/lib/sample";
import { extractBullets } from "@/lib/text";
import { RequirementsPanel } from "./RequirementsPanel";
import { RewritePanel } from "./RewritePanel";
import { ScoreSummary } from "./ScoreSummary";
import { SkillsPanel } from "./SkillsPanel";

const MIN_CHARS = 80;

type Status =
  | { kind: "idle" }
  | { kind: "reading-file" }
  | { kind: "analyzing"; progress: EmbedProgress | null }
  | { kind: "error"; message: string };

interface Analysis {
  id: number;
  match: MatchResult;
  bullets: string[];
}

function progressText(progress: EmbedProgress | null): { text: string; percent: number | null } {
  if (!progress) return { text: "Starting the AI model…", percent: null };
  if (progress.stage === "download") {
    return { text: "Downloading the AI model (about 23 MB, first time only)…", percent: Math.round(progress.percent) };
  }
  return {
    text: `Comparing your résumé with the job… ${progress.done} of ${progress.total} sentences`,
    percent: Math.round((progress.done / progress.total) * 100),
  };
}

export function ResumeMatcher() {
  const [resume, setResume] = useState("");
  const [job, setJob] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const resumeId = useId();
  const jobId = useId();

  const busy = status.kind === "reading-file" || status.kind === "analyzing";
  const canAnalyze = !busy && resume.trim().length >= MIN_CHARS && job.trim().length >= MIN_CHARS;

  async function loadFile(file: File) {
    setStatus({ kind: "reading-file" });
    try {
      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      const isText = file.type === "text/plain" || file.name.toLowerCase().endsWith(".txt");
      if (!isPdf && !isText) {
        // Drag and drop ignores the file input's `accept`, so Word files and images can get here.
        throw new Error("Only PDF and .txt files can be read. Save your résumé as a PDF, or paste the text instead.");
      }
      const text = isPdf ? await readPdfText(file) : await file.text();
      setResume(text);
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
    setStatus({ kind: "analyzing", progress: null });
    try {
      const match = await analyzeMatch(resume, job, (texts) =>
        embedInBrowser(texts, (progress) => setStatus({ kind: "analyzing", progress })),
      );
      setAnalysis((previous) => ({ id: (previous?.id ?? 0) + 1, match, bullets: extractBullets(resume) }));
      setStatus({ kind: "idle" });
      requestAnimationFrame(() => results.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (error) {
      // MatchInputError messages are written for the user; anything else gets a generic hint.
      const message =
        error instanceof MatchInputError
          ? error.message
          : `The analysis failed${error instanceof Error ? ` (${error.message})` : ""}. Reload the page and try again.`;
      setStatus({ kind: "error", message });
    }
  }

  function loadSample() {
    setResume(SAMPLE_RESUME);
    setJob(SAMPLE_JOB);
    setFileName(null);
    setStatus({ kind: "idle" });
  }

  function clearAll() {
    setResume("");
    setJob("");
    setFileName(null);
    setAnalysis(null);
    setStatus({ kind: "idle" });
  }

  const progress = status.kind === "analyzing" ? progressText(status.progress) : null;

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
          {/* Both card headers share min-h-10 so the two text boxes line up despite the Upload button. */}
          <div className="mb-3 flex min-h-10 items-center justify-between gap-3">
            <label htmlFor={resumeId} className="text-lg font-semibold">
              Your résumé
            </label>
            <button type="button" className="btn-secondary" onClick={() => fileInput.current?.click()} disabled={busy}>
              {status.kind === "reading-file" ? "Reading…" : "Upload PDF"}
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="application/pdf,.pdf,text/plain,.txt"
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
            placeholder="Paste your résumé here, or drop a PDF onto this box."
            className="field min-h-72 flex-1"
            spellCheck={false}
          />
          <p className="mt-2 text-xs text-zinc-500">
            {fileName ? `Read from ${fileName}. Check the text and fix anything the PDF mangled. ` : ""}
            Read in your browser, never uploaded.
          </p>
        </div>

        <div className="card flex flex-col">
          <div className="mb-3 flex min-h-10 items-center">
            <label htmlFor={jobId} className="text-lg font-semibold">
              Job description
            </label>
          </div>
          <textarea
            id={jobId}
            value={job}
            onChange={(event) => setJob(event.target.value)}
            placeholder="Paste the full job post, including the requirements."
            className="field min-h-72 flex-1"
            spellCheck={false}
          />
          <p className="mt-2 text-xs text-zinc-500">Paste the whole post. Sections like “About us” and “Benefits” are skipped.</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-primary" onClick={analyze} disabled={!canAnalyze}>
          {status.kind === "analyzing" ? "Analysing…" : "Analyse match"}
        </button>
        <button type="button" className="btn-secondary" onClick={loadSample} disabled={busy}>
          Try with sample data
        </button>
        {(resume || job || analysis) && (
          <button type="button" className="btn-ghost" onClick={clearAll} disabled={busy}>
            Clear
          </button>
        )}
        {!canAnalyze && !busy && (resume || job) && (
          <span className="text-sm text-zinc-500">Add a little more text to both boxes to analyse.</span>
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

      {analysis && (
        <div ref={results} className="scroll-mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <ScoreSummary result={analysis.match} />
            </div>
            <div className="lg:col-span-2">
              <SkillsPanel result={analysis.match} />
            </div>
          </div>
          <RequirementsPanel key={`req-${analysis.id}`} result={analysis.match} />
          <RewritePanel
            key={`rw-${analysis.id}`}
            bullets={analysis.bullets}
            requirements={analysis.match.requirements.map((r) => r.requirement)}
            missingSkills={analysis.match.missingSkills}
          />
        </div>
      )}
    </div>
  );
}
