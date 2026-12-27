"use client";

import { useEffect } from "react";
import { leaveReportStep } from "@/lib/report-step";

/** Takes the place of the page if it crashes. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
    leaveReportStep(); // or each reload would make the report again, and crash again
  }, [error]);

  return (
    <main className="shell flex-1 py-20 sm:py-28">
      <h1 className="text-4xl font-extrabold tracking-tight">Something went wrong</h1>
      <p className="mt-3 max-w-xl text-lg text-soft">That&apos;s our fault, not yours. Your text is still saved in this tab, so nothing you typed is lost.</p>
      <button type="button" onClick={retry} className="btn-primary mt-7">
        Try again
      </button>
    </main>
  );
}
