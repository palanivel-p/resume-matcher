import type { ReactNode } from "react";
import type { MatchResult } from "@/lib/match";
import { Icon } from "./Icon";

function Chips({ skills, className, icon }: { skills: string[]; className: string; icon?: ReactNode }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {skills.map((skill) => (
        <li key={skill} className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-medium wrap-anywhere ${className}`}>
          {icon}
          {skill}
        </li>
      ))}
    </ul>
  );
}

export function SkillsPanel({ result }: { result: MatchResult }) {
  const { matchedSkills, missingSkills, extraSkills } = result;
  return (
    <section aria-labelledby="skills-heading" className="card space-y-6">
      <h2 id="skills-heading" className="text-xl font-bold">
        Skills the job asks for
      </h2>

      <div>
        <h3 className="font-semibold">Missing from your résumé ({missingSkills.length})</h3>
        {missingSkills.length > 0 ? (
          <>
            <p className="mt-1 text-sm text-soft">
              Have you used one of these? Write it down with the same name. Recruiters and screening software often search for the exact words.
            </p>
            <Chips skills={missingSkills} className="bg-miss-soft text-miss" />
          </>
        ) : (
          <p className="mt-1 text-sm text-soft">
            {matchedSkills.length > 0
              ? "None. Your résumé names every skill we found in the job post."
              : "We found no skills that we know in this job post."}
          </p>
        )}
      </div>

      {matchedSkills.length > 0 && (
        <div>
          <h3 className="font-semibold">On your résumé ({matchedSkills.length})</h3>
          <Chips skills={matchedSkills} icon={<Icon name="check" className="size-4" />} className="bg-good-soft text-good" />
        </div>
      )}

      {extraSkills.length > 0 && (
        <details className="group border-t border-line pt-4 print:hidden">
          <summary className="flex min-h-8 items-center gap-2 text-sm font-semibold text-soft hover:text-ink">
            <Icon name="chevron" className="size-4 transition-transform group-open:rotate-180" />
            On your résumé, but not in the job post ({extraSkills.length})
          </summary>
          <Chips skills={extraSkills} className="border border-line bg-sunken text-soft" />
        </details>
      )}
    </section>
  );
}
