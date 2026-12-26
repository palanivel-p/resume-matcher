import type { MatchResult } from "@/lib/match";

function Chips({ skills, className, icon }: { skills: string[]; className: string; icon: string }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {skills.map((skill) => (
        <li key={skill} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm wrap-anywhere ring-1 ring-inset ${className}`}>
          <span aria-hidden="true">{icon}</span>
          {skill}
        </li>
      ))}
    </ul>
  );
}

export function SkillsPanel({ result }: { result: MatchResult }) {
  const { matchedSkills, missingSkills, extraSkills } = result;
  return (
    <section aria-labelledby="skills-heading" className="card space-y-5">
      <h2 id="skills-heading" className="text-lg font-semibold">
        Skills
      </h2>

      <div>
        <h3 className="mb-2 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Missing from your résumé ({missingSkills.length})
        </h3>
        {missingSkills.length > 0 ? (
          <>
            <Chips
              skills={missingSkills}
              icon="!"
              className="bg-amber-50 text-amber-900 ring-amber-600/25 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-400/25"
            />
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              If you have used one of these, name it on your résumé: recruiters and screening software search for the exact words.
            </p>
          </>
        ) : (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {matchedSkills.length > 0
              ? "None. Your résumé names every skill the job lists."
              : "The job post doesn't name any skills we recognise."}
          </p>
        )}
      </div>

      {matchedSkills.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-medium text-zinc-600 dark:text-zinc-400">On your résumé ({matchedSkills.length})</h3>
          <Chips
            skills={matchedSkills}
            icon="✓"
            className="bg-emerald-50 text-emerald-900 ring-emerald-600/25 dark:bg-emerald-950/40 dark:text-emerald-200 dark:ring-emerald-400/25"
          />
        </div>
      )}

      {extraSkills.length > 0 && (
        <details className="group print:hidden">
          <summary className="cursor-pointer text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
            Other skills on your résumé ({extraSkills.length})
          </summary>
          <div className="mt-2">
            <Chips
              skills={extraSkills}
              icon="·"
              className="bg-zinc-50 text-zinc-700 ring-zinc-500/20 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-400/20"
            />
          </div>
        </details>
      )}
    </section>
  );
}
