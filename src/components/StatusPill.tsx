import type { LineStatus } from "@/lib/markup";
import type { CoverageStatus } from "@/lib/match";

const STATUS: Record<CoverageStatus | LineStatus, { label: string; pill: string }> = {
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
  none: {
    label: "No match",
    pill: "bg-zinc-100 text-zinc-700 ring-zinc-500/25 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-400/25",
  },
};

/** Says how well a requirement and the résumé fit together. */
export function StatusPill({ status }: { status: CoverageStatus | LineStatus }) {
  return (
    <span className={`h-fit shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS[status].pill}`}>
      {STATUS[status].label}
    </span>
  );
}
