"use client";

import { useState } from "react";
import type { CoverageStatus, MatchResult } from "@/lib/match";

const STATUS: Record<CoverageStatus, { label: string; pill: string }> = {
  strong: {
    label: "Strong",
    pill: "bg-emerald-50 text-emerald-800 ring-emerald-600/25 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-400/25",
  },
  partial: {
    label: "Partial",
    pill: "bg-amber-50 text-amber-800 ring-amber-600/25 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-400/25",
  },
  gap: {
    label: "Gap",
    pill: "bg-rose-50 text-rose-800 ring-rose-600/25 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-400/25",
  },
};

type Filter = "all" | CoverageStatus;

export function RequirementsPanel({ result }: { result: MatchResult }) {
  const [filter, setFilter] = useState<Filter>("all");
  const count = (status: CoverageStatus) => result.requirements.filter((r) => r.status === status).length;
  const filters: { value: Filter; label: string; count: number }[] = [
    { value: "all", label: "All", count: result.requirements.length },
    { value: "gap", label: "Gaps", count: count("gap") },
    { value: "partial", label: "Partial", count: count("partial") },
    { value: "strong", label: "Strong", count: count("strong") },
  ];
  const shown = filter === "all" ? result.requirements : result.requirements.filter((r) => r.status === filter);

  return (
    <section aria-labelledby="requirements-heading" className="card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="requirements-heading" className="text-lg font-semibold">
          Requirement by requirement
        </h2>
        <div role="group" aria-label="Filter requirements" className="flex flex-wrap gap-1.5">
          {filters.map(({ value, label, count }) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`rounded-full px-3 py-1 text-sm transition-colors ${
                filter === value
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              }`}
            >
              {label} <span className="tabular-nums opacity-70">{count}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        For each line of the job post, the sentence on your résumé that comes closest in meaning.
      </p>

      <ul className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800">
        {shown.map((item) => (
          <li key={item.requirement} className="flex gap-3 py-3">
            <span
              className={`mt-0.5 h-fit shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS[item.status].pill}`}
            >
              {STATUS[item.status].label}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium">{item.requirement}</p>
              {item.evidence && item.status !== "gap" ? (
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  <span className="text-zinc-500">Your résumé: </span>“{item.evidence}”
                </p>
              ) : (
                <p className="mt-1 text-sm text-zinc-500">Nothing on your résumé clearly shows this yet.</p>
              )}
            </div>
          </li>
        ))}
        {shown.length === 0 && <li className="py-3 text-sm text-zinc-500">No requirements in this group.</li>}
      </ul>
    </section>
  );
}
