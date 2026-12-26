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
  const shown = filter === "all" ? result.requirements : result.requirements.filter((r) => r.status === filter);

  return (
    <section aria-labelledby="requirements-heading" className="card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="requirements-heading" className="text-lg font-semibold">
          Requirement by requirement
        </h2>
        <div role="group" aria-label="Filter requirements" className="flex flex-wrap gap-1.5">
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

      <ul className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800">
        {shown.map((item) => (
          <li key={item.requirement} className="flex gap-3 py-3">
            <StatusPill status={item.status} />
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
