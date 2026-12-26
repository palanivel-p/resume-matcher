import { isSameSpelling, knownSkill } from "./skills";
import { normalizeWhitespace } from "./text";

/** Skills a visitor added because the dictionary doesn't have them. They are saved in the browser and nowhere else. */

export const OWN_SKILL_LIMITS = { maxSkills: 30, maxChars: 40 } as const;

const STORAGE_KEY = "own-skills";

export interface AddedSkills {
  /** The visitor's whole list, new skills included. */
  skills: string[];
  added: string[];
  /** Why something they typed wasn't added, in words for the visitor. */
  problems: string[];
}

/** Add what a visitor typed: one skill, or several with commas between them. */
export function addOwnSkills(current: string[], input: string): AddedSkills {
  const { maxSkills, maxChars } = OWN_SKILL_LIMITS;
  const added: string[] = [];
  const problems = new Set<string>();
  for (const typed of input.split(/[,;\n]/)) {
    const name = normalizeWhitespace(typed);
    if (!/[\p{L}\p{N}]/u.test(name)) continue;
    const known = knownSkill(name);
    const listed = [...current, ...added].find((skill) => isSameSpelling(skill, name));
    if (known) problems.add(`${known} is already checked.`);
    else if (listed) problems.add(`${listed} is already on your list.`);
    else if (name.length > maxChars) problems.add(`A skill can have at most ${maxChars} characters.`);
    else if (current.length + added.length >= maxSkills) problems.add(`You can add up to ${maxSkills} skills.`);
    else added.push(name);
  }
  return { skills: [...current, ...added], added, problems: [...problems] };
}

/** The skills from earlier visits. */
export function loadOwnSkills(): string[] {
  try {
    // Check them like new ones: the dictionary may have learned one of them since.
    return addOwnSkills([], localStorage.getItem(STORAGE_KEY) ?? "").skills;
  } catch {
    return []; // the browser doesn't allow saving
  }
}

export function saveOwnSkills(skills: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, skills.join(","));
  } catch {
    // The browser doesn't allow saving, so they're only remembered until the page is closed.
  }
}
