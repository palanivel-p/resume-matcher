import type { LineStatus } from "@/lib/markup";

const STATUS: Record<LineStatus, { label: string; color: string }> = {
  strong: { label: "Fits well", color: "bg-good-soft text-good" },
  partial: { label: "Partly fits", color: "bg-part-soft text-part" },
  none: { label: "No match", color: "bg-line text-soft" },
};

/** Says how well a line of the résumé fits the job. */
export function StatusPill({ status }: { status: LineStatus }) {
  const { label, color } = STATUS[status];
  return <span className={`h-fit min-w-19 shrink-0 rounded-md px-2 py-0.5 text-center text-xs font-semibold whitespace-nowrap ${color}`}>{label}</span>;
}
