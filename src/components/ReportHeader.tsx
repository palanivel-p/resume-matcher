"use client";

import { useEffect } from "react";

interface Props {
  jobTitle: string;
  /** When the analysis was made. */
  date: Date;
}

/** The top of the results. On screen it has the button to save them; on paper it says what the report is about. */
export function ReportHeader({ jobTitle, date }: Props) {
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
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-xl font-semibold tracking-tight print:text-2xl">Résumé match report</h2>
        <div className="hidden print:block">
          <p className="mt-1 font-medium">{jobTitle}</p>
          <p className="mt-1 text-sm text-zinc-600">
            {date.toLocaleDateString("en-GB", { dateStyle: "long" })} · Made with{" "}
            <a href={window.location.origin}>{window.location.host}</a>
          </p>
        </div>
      </div>
      <button type="button" className="btn-secondary print:hidden" onClick={() => window.print()}>
        Print or save as PDF
      </button>
    </header>
  );
}
