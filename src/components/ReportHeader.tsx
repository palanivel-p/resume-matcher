"use client";

import { useEffect, type Ref } from "react";
import { Icon } from "./Icon";

interface Props {
  headingRef: Ref<HTMLHeadingElement>;
  jobTitle: string;
  /** The file the résumé came from, or another name for it. */
  resumeName: string;
  jobCount: number;
  /** When the analysis was made. */
  date: Date;
  /** True while the form is open above the report. */
  isEditing: boolean;
  onEdit: (open: boolean) => void;
}

/** The top of the results. On screen it has the buttons to change or save them; on paper it says what the report is about. */
export function ReportHeader({ headingRef, jobTitle, resumeName, jobCount, date, isEditing, onEdit }: Props) {
  // Browsers suggest the page's title as the name of the PDF, so it's the job's title while printing.
  useEffect(() => {
    const pageTitle = document.title;
    const nameReport = () => {
      document.title = `Match report - ${jobTitle}`;
    };
    const restoreTitle = () => {
      document.title = pageTitle;
    };
    window.addEventListener("beforeprint", nameReport);
    window.addEventListener("afterprint", restoreTitle);
    return () => {
      restoreTitle();
      window.removeEventListener("beforeprint", nameReport);
      window.removeEventListener("afterprint", restoreTitle);
    };
  }, [jobTitle]);

  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-extrabold tracking-tight print:text-2xl">
          Your match report
        </h1>
        <p className="mt-1 wrap-anywhere text-soft print:hidden">
          {resumeName}, checked against {jobCount > 1 ? `${jobCount} jobs` : "one job"}
        </p>
        <div className="hidden print:block">
          <p className="mt-1 font-semibold">{jobTitle}</p>
          <p className="mt-1 text-sm text-soft">
            {date.toLocaleDateString("en-GB", { dateStyle: "long" })} · Made with{" "}
            <a href={window.location.origin}>{window.location.host}</a>
          </p>
        </div>
      </div>
      <div className="flex w-full flex-wrap gap-2 sm:w-auto print:hidden">
        <button type="button" className="btn-secondary flex-1 whitespace-nowrap sm:flex-none" onClick={() => onEdit(!isEditing)} aria-expanded={isEditing}>
          <Icon name={isEditing ? "close" : "pencil"} className="size-4" /> {isEditing ? "Hide the form" : "Edit résumé or jobs"}
        </button>
        <button type="button" className="btn-secondary flex-1 whitespace-nowrap sm:flex-none" onClick={() => window.print()}>
          <Icon name="printer" className="size-4" /> Print or save as PDF
        </button>
      </div>
    </header>
  );
}
