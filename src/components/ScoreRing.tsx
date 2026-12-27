/** Colours for a score, from green for a strong match to red for a weak one. */
export function tone(score: number) {
  if (score >= 75) return { ring: "stroke-good-bar", text: "text-good", bar: "bg-good-bar" };
  if (score >= 55) return { ring: "stroke-fair-bar", text: "text-fair", bar: "bg-fair-bar" };
  if (score >= 35) return { ring: "stroke-part-bar", text: "text-part", bar: "bg-part-bar" };
  return { ring: "stroke-miss-bar", text: "text-miss", bar: "bg-miss-bar" };
}

const RADIUS = 52;
const LENGTH = 2 * Math.PI * RADIUS;

export function ScoreRing({ score, className = "size-36" }: { score: number; className?: string }) {
  return (
    <div className={`relative shrink-0 ${className}`}>
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="11" className="stroke-line" />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - score / 100)}
          style={{ "--ring": LENGTH } as React.CSSProperties}
          className={`ring-drawn transition-[stroke-dashoffset,stroke] duration-700 ${tone(score).ring}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[2.75rem] leading-none font-extrabold tracking-tight tabular-nums">{score}</span>
        <span className="mt-1 text-xs text-soft">out of 100</span>
      </div>
    </div>
  );
}
