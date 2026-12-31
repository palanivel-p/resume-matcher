import { findSkills } from "./skills";

export interface RewriteChanges {
  /** Skills, numbers and claims in the rewrite that the original doesn't have. */
  added: string[];
  /** Skills and numbers in the original that the rewrite lost, and words that share the credit, like "helped". */
  dropped: string[];
}

interface CheckOptions {
  /** Skills the visitor added. */
  ownSkills?: string[];
  /** What the job asks for. The AI sees it too, and sometimes copies claims from it. */
  requirements?: string[];
}

// Whole numbers and decimals, but not the digits in names like "ES6" or "OAuth2".
const NUMBER = /(?<![A-Za-z\d])\d+(?:[.,]\d+)*/g;
const NUMBER_WORDS = ["two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const NUMBER_WORD = new RegExp(`\\b(?:${NUMBER_WORDS.join("|")})\\b`, "gi");

/** The checkable facts in a bullet, as comparison key -> how the bullet writes it ("12000" -> "12,000"). */
function factsIn(text: string, ownSkills: string[]): Map<string, string> {
  const digits = (text.match(NUMBER) ?? []).map((n): [string, string] => [n.replace(/,/g, ""), n]);
  const words = (text.match(NUMBER_WORD) ?? []).map((n): [string, string] => [
    String(NUMBER_WORDS.indexOf(n.toLowerCase()) + 2),
    n,
  ]);
  return new Map([...findSkills(text, ownSkills).map((skill): [string, string] => [skill, skill]), ...words, ...digits]);
}

const WORD = /\p{L}+(?:-\p{L}+)*/gu;

/** Past forms that don't end in "-ed", for the verbs résumés use most. */
const IRREGULAR: Record<string, string> = {
  built: "build", wrote: "write", written: "write", led: "lead", ran: "run", made: "make", gave: "give",
  given: "give", taught: "teach", kept: "keep", sold: "sell", grew: "grow", drove: "drive", driven: "drive",
  spoke: "speak", held: "hold", took: "take", taken: "take", brought: "bring", oversaw: "oversee", won: "win",
};

/** A rough word stem, so that "tested", "tests" and "testing" count as the same word. */
function stem(word: string): string {
  const lower = word.toLowerCase();
  const base = IRREGULAR[lower] ?? lower;
  const cut = base.replace(/(?:ations?|at(?:ing|ed|es|e|or|ors)|ions?|ments?|ings?|ied|ies|ed|ers?|es|ly|s|e|y)$/, "");
  return (cut.length >= 3 ? cut : base).replace(/([^aeiou])\1$/, "$1");
}

const stems = (words: string) => new Set(words.trim().split(/\s+/).map(stem));

/** Words that say nothing new about someone's work, even when the job post uses them too. */
const PLAIN = stems(`
  a an the and or but of to for from in into on onto at by with within without through via across per over under up down
  out off as is are was were be been being has have had do does did this that these those it its their our your my which
  who while when where so than then also both each every all any more most other another new using used use including
  based such not no before after during between about around
  build develop create make write implement produce prepare set turn convert transform work collaborate help assist
  support provide deliver handle add keep maintain update improve increase reduce raise cut boost enhance fix resolve
  complete carry perform run connect integrate serve join
  application app site website tool feature system project product task time day week weekly daily month monthly year
  result need way part work job role experience knowledge skill understanding`);

/** Words that claim more responsibility or a better result than a plain account of the work. */
const BOASTS = stems(`
  led managed headed directed oversaw supervised mentored coached spearheaded pioneered championed owned architected
  orchestrated founded expert expertise expertly advanced senior strategic successfully effectively efficiently
  proactively consistently significantly substantially dramatically drastically seamlessly exceptional outstanding
  excellent proven robust scalable cutting-edge high-performance high-quality`);

/** "Connected forms to a backend" isn't "built a backend": the rewrite may only say so if the original describes making something. */
const MADE = /\b(?:built|created|designed|developed|established|founded|implemented|introduced|launched)\b/i;
const MAKING =
  /\b(?:buil[dt]|creat|design(?!er)|develop(?!er)|establish|found(?:ed|ing)|implement|introduc|launch|ma[dk]e|making|wr[io]t|set(?:ting)? up|turn|convert|produc|cod(?:ed|ing)|programm|start|draft|draw|drew|prepar|put together|automat)/i;

/** Words that say the work was shared. Without them, "helped plan the rota" turns into "planned the rota". */
const SHARED =
  /\b(?:help(?:ed|ing|s)?|assist(?:ed|ing|s)?|support(?:ed|ing|s)?|contribut(?:ed|ing|es?)|collaborat(?:ed|ing|es?|ion)|partner(?:ed|ing)|part of|together with|alongside)\b/i;
const SHARED_WITH = /\b[Ww]ork(?:ed|ing) (?:closely )?with ([a-z]+)/;

/** The words that share the credit in the original, if the rewrite no longer does. */
function lostCredit(original: string, rewritten: string): string | null {
  if (SHARED.test(rewritten) || SHARED_WITH.test(rewritten)) return null;
  const withWhom = original.match(SHARED_WITH);
  if (withWhom && new RegExp(`\\bwith ${withWhom[1]}\\b`).test(rewritten)) return null;
  return (original.match(SHARED) ?? withWhom)?.[0] ?? null;
}

/** Claims in the rewrite that came from the job post or make the work sound bigger, and that the original doesn't make. */
function claimsAdded(original: string, rewritten: string, requirements: string[]): string[] {
  const partsOf = (word: string) => word.split("-").filter(Boolean).map(stem);
  const stemsIn = (text: string) => new Set((text.match(WORD) ?? []).flatMap((word) => [stem(word), ...partsOf(word)]));
  const before = stemsIn(original);
  const job = stemsIn(requirements.join(" "));

  return (rewritten.match(WORD) ?? []).filter((word) => {
    const whole = stem(word);
    if (before.has(whole)) return false;
    if (BOASTS.has(whole)) return true;
    return partsOf(word).some((part) => !before.has(part) && (BOASTS.has(part) || (job.has(part) && !PLAIN.has(part))));
  });
}

/**
 * Compare a rewrite with its original. The model is told not to add or lose any facts, but it
 * sometimes does, so the page points out the difference. Skills and numbers are checked both ways.
 * Other words only count when they come from the job post or are typical boasts: a plain synonym is fine.
 */
export function compareRewrite(
  original: string,
  rewritten: string,
  { ownSkills = [], requirements = [] }: CheckOptions = {},
): RewriteChanges {
  const before = factsIn(original, ownSkills);
  const after = factsIn(rewritten, ownSkills);
  const added = [...after].filter(([key]) => !before.has(key)).map(([, label]) => label);

  // A claim that's part of a skill or number in the line has been dealt with above.
  const named = [...after].flat().join(" ").toLowerCase();
  const seen = new Set<string>(named.match(WORD));
  const made = rewritten.match(MADE)?.[0];
  if (made && !MAKING.test(original)) {
    seen.add(made.toLowerCase());
    added.push(made);
  }
  for (const claim of claimsAdded(original, rewritten, requirements)) {
    const key = claim.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    added.push(claim);
  }

  const dropped = [...before].filter(([key]) => !after.has(key)).map(([, label]) => label);
  const shared = lostCredit(original, rewritten);
  if (shared) dropped.push(shared);

  return { added, dropped };
}
