import { findSkills } from "./skills";

export interface RewriteChanges {
  /** Skills and numbers in the rewrite that the original doesn't have. */
  added: string[];
  /** Skills and numbers in the original that the rewrite lost. */
  dropped: string[];
}

// Whole numbers and decimals, but not the digits in names like "ES6" or "OAuth2".
const NUMBER = /(?<![A-Za-z\d])\d+(?:[.,]\d+)*/g;

/** The checkable facts in a bullet, as comparison key -> how the bullet writes it ("12000" -> "12,000"). */
function factsIn(text: string, ownSkills: string[]): Map<string, string> {
  const numbers = (text.match(NUMBER) ?? []).map((n): [string, string] => [n.replace(/,/g, ""), n]);
  return new Map([...findSkills(text, ownSkills).map((skill): [string, string] => [skill, skill]), ...numbers]);
}

/**
 * Compare the skills and numbers in a rewrite with its original. The model is told not to add
 * or lose any, but it sometimes does, so the page points out the difference.
 */
export function compareRewrite(original: string, rewritten: string, ownSkills: string[] = []): RewriteChanges {
  const before = factsIn(original, ownSkills);
  const after = factsIn(rewritten, ownSkills);
  return {
    added: [...after].filter(([key]) => !before.has(key)).map(([, label]) => label),
    dropped: [...before].filter(([key]) => !after.has(key)).map(([, label]) => label),
  };
}
