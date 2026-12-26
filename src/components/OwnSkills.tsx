"use client";

import { useId, useMemo, useState, type FormEvent, type MouseEvent } from "react";
import type { MatchResult } from "@/lib/match";
import { addOwnSkills } from "@/lib/own-skills";
import { suggestSkills } from "@/lib/suggest";

interface Props {
  /** The job on screen. */
  jobText: string;
  /** Its match, which already counts these skills. */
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

/** Where visitors add skills the dictionary doesn't have: typed, or picked from the names that stand out in the job post. */
export function OwnSkills({ jobText, result, skills, onChange }: Props) {
  const [input, setInput] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  const [problems, setProblems] = useState<string[]>([]);
  const inputId = useId();
  const suggestionsId = useId();
  const suggestions = useMemo(() => suggestSkills(jobText, skills), [jobText, skills]);

  function add(typed: string) {
    const update = addOwnSkills(skills, typed);
    setAdded(update.added);
    setProblems(update.problems);
    if (update.added.length > 0) onChange(update.skills);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    add(input);
    setInput("");
  }

  /** A button in a list disappears once it's pressed. For someone using the keyboard, go on from the one next to it. */
  function moveFocus({ detail, currentTarget }: MouseEvent<HTMLButtonElement>) {
    if (detail > 0) return; // a mouse or a finger
    const item = currentTarget.closest("li");
    const next = item?.nextElementSibling ?? item?.previousElementSibling;
    (next?.querySelector("button") ?? document.getElementById(inputId))?.focus();
  }

  const notes = [...problems, ...added.filter((skill) => skills.includes(skill)).map((skill) => effect(skill, result))];

  return (
    <form onSubmit={submit} className="card">
      <label htmlFor={inputId} className="text-lg font-semibold">
        Add skills to check
      </label>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        If the job names a skill that isn&apos;t listed, add it here. It counts for every job and is saved in this browser.
      </p>
      {suggestions.length > 0 && (
        <div className="mt-4">
          <p id={suggestionsId} className="text-sm font-medium">
            Possible skills in this job post
          </p>
          <ul aria-labelledby={suggestionsId} className="mt-2 flex flex-wrap gap-2">
            {suggestions.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  aria-label={`Add ${name}`}
                  onClick={(event) => {
                    moveFocus(event);
                    add(name);
                  }}
                  className="rounded-full border border-dashed border-zinc-400 px-2.5 py-1 text-left text-sm wrap-anywhere text-zinc-700 transition-colors hover:border-solid hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:focus-visible:outline-zinc-100"
                >
                  + {name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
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
                onClick={(event) => {
                  moveFocus(event);
                  onChange(skills.filter((s) => s !== skill));
                }}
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
