"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import type { Draft } from "@/lib/draft";
import { prepareModel } from "@/lib/embedder";
import { prepareForPdf } from "@/lib/pdf";
import { readResumeFile, RESUME_FILE_TYPES } from "@/lib/resume-file";
import { Icon, Spinner } from "./Icon";
import { BoxProblem, StepTitle } from "./StepTitle";

interface Props {
  /** The id of the text box. */
  id: string;
  text: string;
  /** The file the text was read from. */
  fileName: string | null;
  isDone: boolean;
  problem: string | null;
  /** True while a check runs, when no other file can be picked. */
  busy: boolean;
  onChange: (change: Pick<Draft, "resume" | "fileName">) => void;
}

/** Dragged text goes into the text box as usual. Only files are read here. */
const hasFile = (event: DragEvent | globalThis.DragEvent) => event.dataTransfer?.types.includes("Files") ?? false;

/** Step 1: a résumé from a file, or pasted. */
export function ResumeStep({ id, text, fileName, isDone, problem, busy, onChange }: Props) {
  const [reading, setReading] = useState<string | null>(null); // the name of the file being read
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const problemId = `${id}-problem`;
  const message = fileError ?? problem;
  const isFromFile = fileName !== null && text.trim() !== "";

  // A file dropped anywhere else would open in this tab, in place of the page.
  useEffect(() => {
    const refuse = (event: globalThis.DragEvent) => {
      if (event.defaultPrevented || !event.dataTransfer || !hasFile(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "none";
    };
    window.addEventListener("dragover", refuse);
    return () => window.removeEventListener("dragover", refuse);
  }, []);

  function pickFile() {
    prepareForPdf();
    prepareModel();
    picker.current?.click();
  }

  async function loadFile(file: File) {
    setReading(file.name);
    setFileError(null);
    try {
      onChange({ resume: await readResumeFile(file), fileName: file.name });
    } catch (error) {
      setFileError(error instanceof Error ? error.message : "Couldn't read that file. Paste the text instead.");
    } finally {
      setReading(null);
    }
  }

  function drop(event: DragEvent) {
    setDragging(false);
    if (!hasFile(event)) return;
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file && !busy && !reading) void loadFile(file);
  }

  return (
    <div
      className="flex flex-col p-5 sm:p-6"
      onDragOver={(event) => {
        if (!hasFile(event)) return;
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={drop}
    >
      <StepTitle step={1} isDone={isDone} htmlFor={id}>
        Your résumé
      </StepTitle>

      <button
        type="button"
        onClick={pickFile}
        disabled={busy || reading !== null}
        className={`mt-4 flex min-h-16 w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left transition-colors disabled:cursor-not-allowed ${
          dragging
            ? "border-dashed border-brand bg-brand-soft"
            : isFromFile
              ? "border-line bg-sunken hover:border-brand"
              : "border-dashed border-edge bg-sunken hover:border-brand hover:bg-brand-soft"
        }`}
      >
        {reading ? (
          <>
            <Spinner className="size-6 text-brand" />
            <span className="min-w-0 truncate font-semibold">Reading {reading}…</span>
          </>
        ) : isFromFile ? (
          <>
            <Icon name="file" className="size-6 text-brand" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{fileName}</span>
              <span className="block text-sm text-soft">Check the text below and fix anything that came out wrong.</span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-brand">Replace</span>
          </>
        ) : (
          <>
            <Icon name="upload" className="size-6 text-brand" />
            <span>
              <span className="block font-semibold">Upload PDF or Word</span>
              <span className="block text-sm text-soft">
                <span className="hidden sm:inline">Drop the file here, or paste</span>
                <span className="sm:hidden">Or paste</span> the text below.
              </span>
            </span>
          </>
        )}
      </button>
      <p role="status" className="sr-only">
        {isFromFile && !reading && `${fileName} has been read into the text box.`}
      </p>
      <input
        ref={picker}
        type="file"
        accept={RESUME_FILE_TYPES}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = ""; // let the same file be picked again
          if (file) void loadFile(file);
        }}
      />

      <textarea
        id={id}
        value={text}
        onChange={(event) => {
          setFileError(null);
          onChange({ resume: event.target.value, fileName: event.target.value ? fileName : null });
        }}
        placeholder="Paste the text of your résumé here."
        className="field mt-3 min-h-36 flex-1 resize-y group-data-editing/form:min-h-80 sm:min-h-44"
        spellCheck={false}
        aria-invalid={message !== null}
        aria-describedby={message ? problemId : undefined}
      />
      {message && (
        <BoxProblem id={problemId} role={fileError ? "alert" : undefined}>
          {message}
        </BoxProblem>
      )}
    </div>
  );
}
