import { useMemo } from "react";
import { markUpResume, type LineStatus, type MarkedLine } from "@/lib/markup";
import type { MatchResult } from "@/lib/match";
import { StatusPill } from "./StatusPill";

const EDGE: Record<LineStatus, string> = {
  strong: "border-good-bar",
  partial: "border-part-bar",
  none: "border-edge",
};

function Line({ line }: { line: MarkedLine }) {
  const text = line.parts.map((part, i) =>
    part.skill ? (
      <mark key={i} className="marker">
        {part.text}
      </mark>
    ) : (
      part.text
    ),
  );
  if (line.kind === "heading") return <li className="pt-5 pb-1 font-bold wrap-anywhere break-after-avoid first:pt-0">{text}</li>;
  return (
    <li className="grid gap-x-8 gap-y-1.5 py-1.5 lg:grid-cols-5 print:grid-cols-5">
      <p className={`flex gap-2 border-l-3 pl-3 lg:col-span-3 print:col-span-3 ${line.status ? EDGE[line.status] : "border-transparent"}`}>
        {line.kind === "bullet" && <span aria-hidden="true">•</span>}
        <span className="min-w-0 wrap-anywhere">{text}</span>
      </p>
      {line.status && (
        <div className="flex gap-2.5 pl-4 font-sans lg:col-span-2 lg:pl-0 print:col-span-2 print:pl-0">
          <StatusPill status={line.status} />
          {line.requirement && <p className="min-w-0 pt-px text-sm wrap-anywhere text-soft print:text-xs">{line.requirement}</p>}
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
      <h2 id="resume-heading" className="text-xl font-bold">
        Your résumé, line by line
      </h2>
      <p className="mt-1 text-sm text-soft">
        {result.matchedSkills.length > 0 && (
          <>
            <mark className="marker">Highlighted words</mark> are skills this job asks for.{" "}
          </>
        )}
        The note next to a line is the requirement it comes closest to.
      </p>
      <ul className="mt-5 font-serif print:mt-3 print:text-sm">
        {lines.map((line, i) => (
          <Line key={i} line={line} />
        ))}
      </ul>
      <p className="mt-5 border-t border-line pt-4 text-sm text-soft">
        No note next to a line that does fit this job? Try saying it in the job&apos;s own words.
        {unmatched && " Lines marked “No match” are the first to shorten if you need space."}
      </p>
    </section>
  );
}
