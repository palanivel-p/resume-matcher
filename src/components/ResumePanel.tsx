import { useMemo } from "react";
import { markUpResume, type LineStatus, type MarkedLine } from "@/lib/markup";
import type { MatchResult } from "@/lib/match";
import { StatusPill } from "./StatusPill";

const EDGE: Record<LineStatus, string> = {
  strong: "border-emerald-500",
  partial: "border-amber-500",
  none: "border-zinc-300 dark:border-zinc-700",
};

function Highlight({ children }: { children: string }) {
  return (
    <mark className="rounded-sm bg-emerald-100 box-decoration-clone px-0.5 text-emerald-950 dark:bg-emerald-900/70 dark:text-emerald-50">
      {children}
    </mark>
  );
}

function Line({ line }: { line: MarkedLine }) {
  const text = line.parts.map((part, i) => (part.skill ? <Highlight key={i}>{part.text}</Highlight> : part.text));
  if (line.kind === "heading") return <li className="pt-4 pb-1 text-sm font-semibold wrap-anywhere break-after-avoid first:pt-0">{text}</li>;
  return (
    <li className="grid gap-x-6 gap-y-1.5 py-1.5 lg:grid-cols-5 print:grid-cols-5">
      <p
        className={`flex gap-2 border-l-2 pl-3 text-sm lg:col-span-3 print:col-span-3 ${line.status ? EDGE[line.status] : "border-transparent"}`}
      >
        {line.kind === "bullet" && <span aria-hidden="true">•</span>}
        <span className="min-w-0 wrap-anywhere">{text}</span>
      </p>
      {line.status && (
        <div className="flex gap-2 pl-3.5 lg:col-span-2 lg:pl-0 print:col-span-2 print:pl-0">
          <StatusPill status={line.status} />
          {line.requirement && (
            <p className="min-w-0 pt-0.5 text-xs wrap-anywhere text-zinc-600 dark:text-zinc-400">{line.requirement}</p>
          )}
        </div>
      )}
    </li>
  );
}

/** The requirements list seen from the other side: what each line of the résumé does for the job. */
export function ResumePanel({ resume, result }: { resume: string; result: MatchResult }) {
  const lines = useMemo(() => markUpResume(resume, result), [resume, result]);
  const unmatched = lines.some((line) => line.status === "none");
  return (
    <section aria-labelledby="resume-heading" className="card">
      <h2 id="resume-heading" className="text-lg font-semibold">
        Your résumé, line by line
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        {result.matchedSkills.length > 0 && (
          <>
            <Highlight>Highlighted words</Highlight> are skills this job asks for.{" "}
          </>
        )}
        The note next to a line is the requirement it comes closest to.
      </p>
      <ul className="mt-4">
        {lines.map((line, i) => (
          <Line key={i} line={line} />
        ))}
      </ul>
      <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-400">
        No note next to a line that does fit this job? Try saying it in the job&apos;s own words.
        {unmatched && " Lines marked “No match” are the first to shorten if you need space."}
      </p>
    </section>
  );
}
