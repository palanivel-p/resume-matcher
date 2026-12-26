"use client";

import { useEffect, useId, useState } from "react";
import { REWRITE_LIMITS, type RewriteItem, type RewriteResponse, type RewriteStatus } from "@/lib/rewrite";
import { compareRewrite } from "@/lib/rewrite-check";
import { CopyButton } from "./CopyButton";

interface Props {
  bullets: string[];
  requirements: string[];
  missingSkills: string[];
  /** Skills the visitor added. */
  ownSkills: string[];
}

/** Points out skills and numbers the AI added or lost, so nothing untrue ends up on a résumé. */
function ChangeNote({ original, rewritten, ownSkills }: RewriteItem & Pick<Props, "ownSkills">) {
  const { added, dropped } = compareRewrite(original, rewritten, ownSkills);
  if (added.length === 0 && dropped.length === 0) return null;
  return (
    <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm wrap-anywhere text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
      <span className="font-medium">Check before using.</span>
      {added.length > 0 && ` Not in your original: ${added.join(", ")}.`}
      {dropped.length > 0 && ` Left out by the AI: ${dropped.join(", ")}.`}
    </p>
  );
}

export function RewritePanel({ bullets, requirements, missingSkills, ownSkills }: Props) {
  const [status, setStatus] = useState<RewriteStatus | null>(null);
  const [selected, setSelected] = useState<Set<number>>(
    () => new Set(bullets.slice(0, 3).map((_, i) => i)),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rewrites, setRewrites] = useState<RewriteItem[]>([]);
  const headingId = useId(); // there is one panel per job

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
      const chosen = [...selected].sort((a, b) => a - b).map((i) => bullets[i].slice(0, REWRITE_LIMITS.maxBulletChars));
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
      setRewrites(body.rewrites);
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (bullets.length === 0) return null;

  const disabled = !status?.enabled;
  const outOfUses = status?.enabled && status.remainingToday === 0;

  return (
    <section aria-labelledby={headingId} className={`card ${rewrites.length === 0 ? "print:hidden" : ""}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={headingId} className="text-lg font-semibold">
          <span className="print:hidden">Rewrite bullets for this job</span>
          <span className="hidden print:inline">Bullets rewritten for this job</span> <span className="ml-1 align-middle text-xs font-medium text-violet-700 dark:text-violet-300">AI</span>
        </h2>
        {status?.enabled && (
          <span className="text-sm tabular-nums text-zinc-500 print:hidden">
            {status.remainingToday} of {status.limitPerDay} free rewrites left today
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 print:hidden">
        Pick up to {REWRITE_LIMITS.maxBullets} bullets. Only those bullets and the job requirements are sent to Groq&apos;s free AI
        (Groq doesn&apos;t keep API inputs by default). It rewords what you wrote and is told never to invent skills or numbers.
      </p>

      {status && disabled && (
        <p className="mt-4 rounded-lg bg-zinc-100 p-3 text-sm text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          AI rewriting is switched off on this copy of the app. The match analysis above still works fully.
        </p>
      )}

      <fieldset className="mt-4 print:hidden" disabled={disabled || busy}>
        <legend className="sr-only">Bullets to rewrite</legend>
        <ul className="max-h-80 space-y-1 overflow-y-auto pr-1">
          {bullets.map((bullet, i) => {
            const checked = selected.has(i);
            const full = !checked && selected.size >= REWRITE_LIMITS.maxBullets;
            return (
              <li key={`${i}-${bullet}`}>
                <label
                  className={`flex cursor-pointer gap-3 rounded-lg p-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800/60 ${
                    full ? "cursor-not-allowed opacity-50" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 shrink-0 accent-zinc-900 dark:accent-zinc-100"
                    checked={checked}
                    disabled={full}
                    onChange={() => toggle(i)}
                  />
                  <span className="min-w-0 wrap-anywhere">{bullet}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <div className="mt-4 flex flex-wrap items-center gap-3 print:hidden">
        <button
          type="button"
          onClick={rewrite}
          disabled={disabled || busy || selected.size === 0 || Boolean(outOfUses)}
          className="btn-primary"
        >
          {busy ? "Rewriting…" : `Rewrite ${selected.size} bullet${selected.size === 1 ? "" : "s"}`}
        </button>
        <span className="text-sm text-zinc-500 tabular-nums">
          {selected.size} of {REWRITE_LIMITS.maxBullets} selected
        </span>
      </div>

      <div aria-live="polite">
        {error && (
          <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950/40 dark:text-rose-200 print:hidden">
            {error}
          </p>
        )}
        {rewrites.length > 0 && (
          <ul className="mt-6 space-y-4">
            {rewrites.map((item) => (
              <li key={item.original} className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                <p className="text-sm wrap-anywhere text-zinc-500 line-through decoration-zinc-400/60">{item.original}</p>
                <p className="mt-2 font-medium wrap-anywhere">{item.rewritten}</p>
                <ChangeNote {...item} ownSkills={ownSkills} />
                <div className="mt-2 flex items-start justify-between gap-3">
                  <p className="text-xs wrap-anywhere text-zinc-500">{item.reason}</p>
                  <CopyButton text={item.rewritten} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
