"use client";

import { useId, useState, type FormEvent, type MouseEvent } from "react";
import type { MatchResult } from "@/lib/match";
import { addOwnSkills } from "@/lib/own-skills";
import { Icon } from "./Icon";

interface Props {
  /** The match with the job on screen, which already counts these skills. */
  result: MatchResult;
  /** Names in the job post that look like skills, but don't count yet. */
  suggestions: string[];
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
export function OwnSkills({ result, suggestions, skills, onChange }: Props) {
  const [input, setInput] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  const [problems, setProblems] = useState<string[]>([]);
  const inputId = useId();
  const suggestionsId = useId();

  function add(typed: string) {
    const update = addOwnSkills(skills, typed);
    setAdded(update.added);
    setProblems(update.problems);
    if (update.added.length > 0) onChange(update.skills);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!input.trim()) return document.getElementById(inputId)?.focus();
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
      <h2 className="text-lg font-bold">
        <label htmlFor={inputId}>Add skills to check</label>
      </h2>
      <p className="mt-1 text-sm text-soft">
        We know more than 230 skills. If the job names another one, add it here and it counts from now on.
      </p>
      {suggestions.length > 0 && (
        <div className="mt-4">
          <p id={suggestionsId} className="text-sm font-semibold">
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
                  className="flex min-h-9 items-center gap-1.5 rounded-lg border border-dashed border-edge px-2.5 py-1 text-left text-sm font-medium wrap-anywhere transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand-strong"
                >
                  <Icon name="plus" className="size-4 text-brand" />
                  {name}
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
          placeholder="e.g. Pipedrive, SPSS"
          maxLength={300}
          autoComplete="off"
          className="field py-2"
        />
        <button type="submit" className="btn-secondary">
          Add
        </button>
      </div>
      <div aria-live="polite">
        {notes.map((note) => (
          <p key={note} className="mt-2 text-sm wrap-anywhere text-soft">
            {note}
          </p>
        ))}
      </div>
      {skills.length > 0 && (
        <>
          <ul aria-label="Skills you added" className="mt-4 flex flex-wrap gap-2">
            {skills.map((skill) => (
              <li
                key={skill}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-sunken py-0.5 pr-0.5 pl-2.5 text-sm font-medium wrap-anywhere"
              >
                {skill}
                <button
                  type="button"
                  aria-label={`Remove ${skill}`}
                  onClick={(event) => {
                    moveFocus(event);
                    onChange(skills.filter((s) => s !== skill));
                  }}
                  className="flex size-7 shrink-0 items-center justify-center rounded-md text-soft hover:bg-brand-soft hover:text-brand-strong"
                >
                  <Icon name="close" className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-faint">Saved in this browser, for every job you check.</p>
        </>
      )}
    </form>
  );
}
