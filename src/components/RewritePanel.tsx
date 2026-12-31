"use client";

import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { RatedLine } from "@/lib/markup";
import { REWRITE_LIMITS, type RewriteItem, type RewriteResponse, type RewriteStatus } from "@/lib/rewrite";
import { compareRewrite } from "@/lib/rewrite-check";
import { countStep } from "@/lib/visits";
import { CopyButton } from "./CopyButton";
import { Icon, Spinner } from "./Icon";
import { StatusPill } from "./StatusPill";

interface Props {
  /** The lines of the résumé that can be rewritten. */
  lines: RatedLine[];
  requirements: string[];
  missingSkills: string[];
  /** Skills the visitor added. */
  ownSkills: string[];
}

const START_WITH = 3;

/** The lines to start with: the ones that come close, because better words help those most. Or else the first few. */
function pickLines(lines: RatedLine[]): Set<number> {
  const all = lines.map((_, i) => i);
  const close = all.filter((i) => lines[i].status === "partial");
  return new Set((close.length > 0 ? close : all).slice(0, START_WITH));
}

const count = (n: number) => `${n} ${n === 1 ? "line" : "lines"}`;

type CheckProps = Pick<Props, "ownSkills" | "requirements">;

/** Points out what the AI added or lost, so nothing untrue ends up on a résumé. */
function ChangeNote({ original, rewritten, ...check }: RewriteItem & CheckProps) {
  const { added, dropped } = compareRewrite(original, rewritten, check);
  if (added.length === 0 && dropped.length === 0) return null;
  return (
    <p className="mt-3 flex gap-2 rounded-lg bg-part-soft px-3 py-2 text-sm text-part">
      <Icon name="alert" />
      <span className="min-w-0 wrap-anywhere">
        <span className="font-semibold">Check before using.</span>
        {added.length > 0 && ` Not in your original: ${added.join(", ")}.`}
        {dropped.length > 0 && ` Left out by the AI: ${dropped.join(", ")}.`}
      </span>
    </p>
  );
}

function Rewrite({ item, ...check }: { item: RewriteItem } & CheckProps) {
  return (
    <li className="rounded-xl border border-line p-4 sm:p-5">
      <p className="text-xs font-semibold text-faint">Before</p>
      <p className="font-serif wrap-anywhere text-soft">{item.original}</p>
      <p className="mt-3 text-xs font-semibold text-good">After</p>
      <p className="font-serif text-lg leading-snug font-semibold wrap-anywhere">{item.rewritten}</p>
      <ChangeNote {...item} {...check} />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 flex-1 basis-60 text-sm wrap-anywhere text-soft">{item.reason}</p>
        <CopyButton text={item.rewritten} />
      </div>
    </li>
  );
}

export function RewritePanel({ lines, requirements, missingSkills, ownSkills }: Props) {
  const [status, setStatus] = useState<RewriteStatus | null>(null);
  const [selected, setSelected] = useState(() => pickLines(lines));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rewrites, setRewrites] = useState<RewriteItem[]>([]);
  const headingId = useId(); // there is one panel per job
  const results = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/rewrite")
      .then((res) => (res.ok ? (res.json() as Promise<RewriteStatus>) : null))
      .catch(() => null)
      .then((value) => {
        if (!cancelled) setStatus(value ?? { enabled: false, remainingToday: 0, limitPerDay: 0 });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function toggle(index: number) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else if (next.size < REWRITE_LIMITS.maxBullets) next.add(index);
      return next;
    });
  }

  async function rewrite() {
    setBusy(true);
    setError(null);
    try {
      const chosen = [...selected].sort((a, b) => a - b).map((i) => lines[i].text.slice(0, REWRITE_LIMITS.maxBulletChars));
      const res = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bullets: chosen,
          requirements: requirements
            .slice(0, REWRITE_LIMITS.maxRequirements)
            .map((r) => r.slice(0, REWRITE_LIMITS.maxRequirementChars)),
          missingSkills: missingSkills.slice(0, REWRITE_LIMITS.maxMissingSkills),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as Partial<RewriteResponse> & { error?: string };
      if (typeof body.remainingToday === "number") {
        const remainingToday = body.remainingToday;
        setStatus((s) => (s ? { ...s, remainingToday } : s));
      }
      if (!res.ok || !body.rewrites) {
        setError(body.error ?? "Rewriting failed. Try again in a minute.");
        return;
      }
      const { rewrites } = body;
      countStep("rewrite");
      flushSync(() => setRewrites(rewrites));
      results.current?.scrollIntoView({ block: "nearest" }); // on a phone they'd be below the screen
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const isOff = status !== null && !status.enabled;
  const isUsedUp = status?.enabled === true && status.remainingToday === 0;

  return (
    <section aria-labelledby={headingId} className={`card ${rewrites.length === 0 ? "print:hidden" : ""}`}>
      <h2 id={headingId} className="text-xl font-bold">
        <span className="print:hidden">Rewrite lines for this job</span>
        <span className="hidden print:inline">Lines rewritten for this job</span>
      </h2>
      <p className="mt-1 max-w-3xl text-sm text-soft print:hidden">
        AI rewords the lines you pick to suit the job. It&apos;s told not to invent anything, and we point out skills, numbers and
        claims that don&apos;t match your original. For this, those lines and what the job asks for are sent to Groq, an AI service that doesn&apos;t keep
        them by default.
      </p>

      {isOff ? (
        <p className="mt-5 flex gap-2 rounded-xl bg-sunken p-4 text-sm text-soft print:hidden">
          <Icon name="alert" /> AI rewriting is switched off at the moment. The rest of your report works as usual.
        </p>
      ) : lines.length === 0 ? (
        <p className="mt-5 flex gap-2 rounded-xl bg-sunken p-4 text-sm text-soft print:hidden">
          <Icon name="alert" /> We found no lines about your work that are long enough to rewrite.
        </p>
      ) : (
        <>
          <fieldset className="mt-5 print:hidden" disabled={busy}>
            <legend className="font-semibold">Pick up to {REWRITE_LIMITS.maxBullets} lines</legend>
            <ul className="mt-2 max-h-112 overflow-y-auto rounded-xl border border-line">
              {lines.map(({ text, status }, i) => {
                const checked = selected.has(i);
                const full = !checked && selected.size >= REWRITE_LIMITS.maxBullets;
                return (
                  <li key={`${i}-${text}`} className="not-first:border-t not-first:border-line">
                    <label
                      className={`flex items-start gap-3 px-4 py-3 ${
                        full ? "cursor-not-allowed opacity-55" : checked ? "cursor-pointer bg-brand-soft" : "cursor-pointer hover:bg-sunken"
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="mt-1 size-4.5 shrink-0 accent-brand"
                        checked={checked}
                        disabled={full}
                        onChange={() => toggle(i)}
                      />
                      <span className="flex min-w-0 flex-1 flex-col items-start gap-1.5 sm:flex-row sm:justify-between sm:gap-4">
                        <span className="min-w-0 font-serif wrap-anywhere">{text}</span>
                        {status && (
                          <span className="flex sm:mt-0.5">
                            <StatusPill status={status} />
                          </span>
                        )}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 print:hidden">
            <button
              type="button"
              onClick={rewrite}
              disabled={!status || busy || selected.size === 0 || isUsedUp}
              className="btn-primary w-full sm:w-auto"
            >
              {busy ? <Spinner /> : <Icon name="spark" />}
              {busy ? "Rewriting…" : selected.size === 0 ? "Pick a line first" : `Rewrite ${count(selected.size)}`}
            </button>
            {status && (
              <p className="text-sm text-soft tabular-nums">
                {isUsedUp
                  ? "Today's free rewrites are used up. You'll get new ones tomorrow."
                  : `${status.remainingToday} of ${status.limitPerDay} free rewrites left today`}
              </p>
            )}
          </div>
        </>
      )}

      <div aria-live="polite">
        {error && (
          <p className="mt-4 flex gap-2 rounded-xl bg-miss-soft p-4 text-sm font-medium text-miss print:hidden">
            <Icon name="alert" /> {error}
          </p>
        )}
        {rewrites.length > 0 && (
          <div ref={results} className="scroll-mt-10 pt-6">
            <p className="font-semibold">Read each line before you use it: everything in it has to be true.</p>
            <ul className="mt-3 space-y-4">
              {rewrites.map((item) => (
                <Rewrite key={item.original} item={item} ownSkills={ownSkills} requirements={requirements} />
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
