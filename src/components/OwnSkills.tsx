"use client";

import { useId, useState, type FormEvent } from "react";
import type { MatchResult } from "@/lib/match";
import { addOwnSkills } from "@/lib/own-skills";

interface Props {
  /** The match on screen, which already counts these skills. */
  result: MatchResult;
  skills: string[];
  onChange: (skills: string[]) => void;
}

/** What an added skill does for the job on screen. */
function effect(skill: string, { matchedSkills, missingSkills }: MatchResult): string {
  if (matchedSkills.includes(skill)) return `${skill} is in the job post and on your résumé.`;
  if (missingSkills.includes(skill)) return `${skill} is in the job post, but not on your résumé.`;
  return `${skill} isn't in this job post, so it doesn't count here.`;
}

/** Where visitors add skills the dictionary doesn't have. */
export function OwnSkills({ result, skills, onChange }: Props) {
  const [input, setInput] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  const [problems, setProblems] = useState<string[]>([]);
  const inputId = useId();

  function add(event: FormEvent) {
    event.preventDefault();
    const update = addOwnSkills(skills, input);
    setAdded(update.added);
    setProblems(update.problems);
    setInput("");
    if (update.added.length > 0) onChange(update.skills);
  }

  const notes = [...problems, ...added.filter((skill) => skills.includes(skill)).map((skill) => effect(skill, result))];

  return (
    <form onSubmit={add} className="card">
      <label htmlFor={inputId} className="text-lg font-semibold">
        Add skills to check
      </label>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        If the job names a skill that isn&apos;t listed, add it here. It counts for every job and is saved in this browser.
      </p>
      <div className="mt-4 flex gap-2">
        <input
          id={inputId}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="e.g. Salesforce, SAP"
          maxLength={300}
          autoComplete="off"
          className="field py-2"
        />
        <button type="submit" className="btn-secondary" disabled={!input.trim()}>
          Add
        </button>
      </div>
      <div aria-live="polite">
        {notes.map((note) => (
          <p key={note} className="mt-2 text-sm wrap-anywhere text-zinc-600 dark:text-zinc-400">
            {note}
          </p>
        ))}
      </div>
      {skills.length > 0 && (
        <ul aria-label="Skills you added" className="mt-3 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <li
              key={skill}
              className="inline-flex items-center gap-1 rounded-full bg-zinc-50 py-1 pr-1 pl-2.5 text-sm wrap-anywhere text-zinc-700 ring-1 ring-zinc-500/20 ring-inset dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-400/20"
            >
              {skill}
              <button
                type="button"
                aria-label={`Remove ${skill}`}
                onClick={() => onChange(skills.filter((s) => s !== skill))}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
