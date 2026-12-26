"use client";

import { useState } from "react";
import type { CoverageStatus, MatchResult } from "@/lib/match";
import { PillButton } from "./PillButton";
import { StatusPill } from "./StatusPill";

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
  const isShown = (status: CoverageStatus) => filter === "all" || filter === status;

  return (
    <section aria-labelledby="requirements-heading" className="card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="requirements-heading" className="text-lg font-semibold">
          Requirement by requirement
        </h2>
        <div role="group" aria-label="Filter requirements" className="flex flex-wrap gap-1.5 print:hidden">
          {filters.map(({ value, label, count }) => (
            <PillButton key={value} pressed={filter === value} onClick={() => setFilter(value)}>
              {label} <span className="tabular-nums opacity-70">{count}</span>
            </PillButton>
          ))}
        </div>
      </div>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        For each line of the job post, the sentence on your résumé that comes closest in meaning.
      </p>

      {/* The filter only hides items on screen: a printed report is always complete.
          Every item after the first one shown has a line above it. */}
      <ul className="mt-4">
        {result.requirements.map((item) => (
          <li
            key={item.requirement}
            className={`gap-3 border-zinc-200 py-3 dark:border-zinc-800 [li:not(.hidden)~&]:border-t print:not-first:border-t ${
              isShown(item.status) ? "flex" : "hidden print:flex"
            }`}
          >
            <StatusPill status={item.status} />
            <div className="min-w-0 wrap-anywhere">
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
        {!result.requirements.some((r) => isShown(r.status)) && (
          <li className="py-3 text-sm text-zinc-500 print:hidden">No requirements in this group.</li>
        )}
      </ul>
    </section>
  );
}
