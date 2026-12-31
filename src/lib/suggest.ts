import { findSkills, isEverydayName, isSameSpelling, knownSkill, locateSkills, SKILLS, type TextRange } from "./skills";
import { extractRequirements, jobTitle } from "./text";

/**
 * Finds names in a job post that look like skills the dictionary doesn't have. English writes tools,
 * certificates and standards with capitals ("Pipedrive", "ISO 22000"), but also teams, places, perks and the
 * employer. The words around a name tell them apart: "experience with X" and "tools like X" are about a skill.
 *
 * It's a guess, so nothing counts until the visitor adds it. The rules were written with 585 real job posts. In 60
 * posts from other employers, 162 of the 177 suggestions were skills.
 */

const wordSet = (list: string) => new Set(list.trim().split(/\s+/));

/** Words around a name that aren't part of it: "Senior Salesforce Administrator" is about Salesforce. */
const QUALIFIERS = wordSet(`
  senior junior lead staff principal head chief certified licensed registered board state eligible strong advanced basic fluent
  professional relevant previous proven certification certificate license degree experience skill knowledge ability
  proficiency expertise understanding engineer developer director designer analyst architect administrator specialist
  associate assistant coordinator consultant executive officer leader intern supervisor technician partner provider physician nurse
  practitioner team department
`);

/** Other words that don't make a skill, alone or together. */
const ORDINARY = wordSet(`
  a an the and or of in on at to for with by from as is are be we you our your it its this that these those all any other
  i us not no if when who what how why where will must can may should have has do more most new also about use manage nice
  bachelor master diploma requirement qualification responsibility bonus plus minimum preferred required internal external general manager
  million billion year month week day hour friday saturday sunday holiday time full part shift calendar motion member resident
  company organization business group office kitchen coach field channel federal society account community
  engineering product design sales marketing finance financial legal operation support customer success service security data science
  medicine people talent human resource recruiting analytics research compliance strategy communication accounting procurement growth
  partnership leadership quality production logistics warehouse creative brand content management project program planning process
  solution platform cloud system software hardware server technology tech digital enterprise global distribution retail assembly
  consulting learning safety inventory manufacturing development tool
  usa u.s uk eu united states kingdom america american canada canadian europe european asia asian australia australian germany france
  india ireland california texas florida washington illinois virginia maryland ohio georgia york london ontario alberta
  north south east west emea apac latam amer anz dach nordic nyc
  ceo cto cfo coo cmo cio vp svp hr it pr pto fte phd mba ba bs bsc ms msc md ged stem gpa high school university college
  computer math mathematics statistics economics biology chemistry physics inc llc ltd gmbh
  ai ui ux api sdk kpi okr roi sla faq id etc pdf url tbd asap b2b b2c dtc c-level c-suite sme r&d l&d
`);

/** Companies with many products: "Google" says little, but "Google Analytics" is a skill. */
const MAKERS = wordSet("google microsoft ms adobe amazon apache apple atlassian ibm meta facebook linkedin oracle");
/** Other first words of longer names, which count even at the start of a sentence: "Six Sigma", "Power Apps". */
const NAME_START = /^(?:Six|Lean|Power|Visual|Electronic|Windows)$/;

const CUE_BEFORE =
  /(?:\b(?:experience|proficien\w+|familiar\w*|knowledge|expertise|expert|skilled|skills|certifi\w+|licen[sc]es?|fluen\w+|using|use|utili[sz]\w+|leverag\w+|such as|like|including|tools?|software|systems?|platforms?|technolog\w+|languages?|frameworks?|stack|hands-on|background|understanding|trained|command of|comfortable)\b|\b(?:e\.g|i\.e)\b\.?)[^.;]{0,45}$/i;
const CUE_AFTER =
  /^\W{0,3}(?:experience|certifi\w+|licen[sc]es?|software|tools?|systems?|platforms?|frameworks?|standards?|regulations?|guidelines?|compliance|proficien\w+|skills?|knowledge|expertise|or (?:similar|equivalent|other|comparable|related|any)|etc|(?:strongly |highly )?(?:preferred|required)|(?:is |are )?(?:a )?(?:big |strong )?(?:plus|must|bonus))\b/i;

const GROUPS =
  "teams?|departments?|functions?|stakeholders?|partners?|compan(?:y|ies)|customers?|clients?|countries|cities|locations?|markets?|regions?|states?|offices?";
/** "Degree in X", "licensed in X", "partner with X" and "teams (X, Y)" are about subjects, places and people. */
const NOT_A_SKILL_BEFORE = [
  /\b(?:degree|diploma|bachelor|master|major|(?:b\.?sc?|m\.?sc?|ph\.?d)\.? in)\b[^.;]{0,60}$/i,
  /\b(?:(?:licensed|based|located) in|residents? of|partner\w* with|collaborat\w+ with|report\w* to|join|joining|at)(?: the| our)?\W*$/i,
  new RegExp(String.raw`\b(?:${GROUPS})\W{0,3}(?:(?:such as|like|including|e\.g|i\.e)\W{0,3})?$`, "i"),
];
const NOT_A_SKILL_AFTER = new RegExp(
  String.raw`^\W{0,3}(?:${GROUPS}|organi[sz]ations?|leaders?|leadership|managers?|engineers?|groups?|employees?|staff|colleagues|counterparts|consumers?|audiences?|values?|cultures?)\b`,
  "i",
);

/** Lines about the company, the place or the perks, since not every post puts them under a heading of their own. */
const NOT_ABOUT_THE_WORK =
  /^location\b|\b(?:401\(?k\)?|(?:health|life|dental) insurance|paid time off|pto|parental leave|paid leave|stipend|allowance|discounts?|hsa|fsa|wellbeing|reimbursement|per hour|pay range|base pay|resource groups?|ergs?|background check|e-verify|nyse|nasdaq)\b/i;

// One word of a name: Salesforce, SAP, iOS, S/4HANA, P&L, Outreach.io.
const NAME_WORD = String.raw`(?:(?:\p{Lu}|PL|TCP)\/[\p{Lu}\d]|\.?\p{Lu}|\p{Ll}{1,3}\p{Lu})[\p{L}\p{N}&+#-]*(?:\.\p{L}+)?`;
// Several of them, also with a number or an "of": Google Sheets, SOC 2, Bill of Materials. But "SAP 5 years" is SAP.
const NAME = new RegExp(
  String.raw`(?<![\p{L}\p{N}&@.'’-]|[:/]\/)${NAME_WORD}` +
    String.raw`(?: (?:(?:of (?:the )?)?(?!(?:AND|OR)\b)${NAME_WORD}|\d{1,5}(?![\d+%]|,\d| (?:years?|months?|days?|hours?|people)\b)))*`,
  "gu",
);
const ONLY_A_NAME = new RegExp(`^${NAME.source}$`, "u");
/** SAP, HL7, P&L. But "JD1008" is a job number. */
const ACRONYM = /^(?!.*\d{3})\p{Lu}[\p{Lu}\d&]{2,5}$/u;

/** Written like a name even at the start of a sentence: SAP, HubSpot, iOS, HL7. */
const isUnusual = (word: string) => /\p{Lu}.*\p{Lu}|\p{Ll}\p{Lu}|\p{Lu}.*\d|\d.*\p{Lu}/u.test(word);

const isIn = (words: Set<string>, word: string) => {
  const lower = word.toLowerCase();
  return [lower, lower.replace(/s$/, ""), lower.replace(/ies$/, "y")].some((form) => words.has(form));
};
const isMaker = (word: string) => isIn(MAKERS, word);
/** "AI-powered" and "Hands-on" only describe what comes after them. "E-commerce" doesn't. */
const isQualifier = (word: string) => /^[^-]{2,}(?:-\p{Ll}+)+$/u.test(word) || isIn(QUALIFIERS, word);
const isOrdinary = (word: string) => /^(?:\d+|\p{L})$/u.test(word) || isQualifier(word) || isMaker(word) || isIn(ORDINARY, word);

/** The employer, from phrases like "at Acme", "join Acme", "About Acme" and "Acme’s mission". */
function employerNames(jobText: string): string[] {
  const word = String.raw`\p{Lu}[\p{L}\p{N}]{0,30}`; // without a limit, a long text without spaces takes forever
  const name = `(${word}(?: ${word}){0,2})`;
  const phrases = [
    String.raw`\b(?:[Aa]t|[Jj]oin(?:ing)?) ${name}`,
    String.raw`^About ${name}$`,
    String.raw`${name}['’]s? `,
    String.raw`^${name} (?:is|offers|provides|helps|was|has)\b(?! (?:an? )?(?:plus|must|required|preferred|bonus|nice))`,
  ];
  return phrases
    .flatMap((phrase) => [...jobText.matchAll(new RegExp(phrase, "gmu"))].map((match) => match[1]))
    .filter((found) => !found.split(" ").every(isOrdinary) && !ACRONYM.test(found));
}

/** Two names belong to one list if there's only a separator between them, or a short item: "Airflow, dbt and Looker". */
const isListGap = (gap: string) =>
  /[,/&(]|\b(?:and|or)\b/i.test(gap) &&
  !/[.;:]\s/.test(gap) &&
  gap.split(/[,/&()]|\b(?:and|or)\b/i).every((part) => part.trim().split(/\s+/).length <= 2);

function listsOfNames(line: string): TextRange[][] {
  const lists: TextRange[][] = [];
  for (const match of line.matchAll(NAME)) {
    const name = { start: match.index, end: match.index + match[0].length };
    const previous = lists.at(-1)?.at(-1);
    if (previous && isListGap(line.slice(previous.end, name.start))) lists.at(-1)!.push(name);
    else lists.push([name]);
  }
  return lists;
}

/** Longer lines aren't sentences, but something like a file pasted by mistake. */
const MAX_LINE = 1000;

/** The lines about the work. Names below each other become one list: "• Excel" and "• SAP" are read as "Excel, SAP". */
function linesToRead(jobText: string): string[] {
  const title = jobTitle(jobText);
  const lines: string[] = [];
  let inList = false;
  for (const line of extractRequirements(jobText, 100, 1)) {
    if (line === title || line.length > MAX_LINE || NOT_ABOUT_THE_WORK.test(line)) continue;
    const isName = ONLY_A_NAME.test(line);
    lines.push(isName && inList ? `${lines.pop()}, ${line}` : line);
    inList = isName;
  }
  return lines;
}

/**
 * False where every noun has a capital, as in German. There, half of the words inside a sentence have one; in English
 * it's one in ten. A few lines are too little to tell.
 */
function capitalsMeanNames(lines: string[]): boolean {
  const inside = lines.flatMap((line) => line.match(/(?<=[\p{Ll},] )\p{L}{4,}/gu) ?? []);
  return inside.length < 40 || inside.filter((word) => /^\p{Lu}/u.test(word)).length < inside.length * 0.3;
}

const DICTIONARY = SKILLS.map((skill) => skill.name);

/** True if a name says no more than a skill in the dictionary does, like "Python Developer". */
function addsNothing(name: string, startsWithMaker: boolean): boolean {
  if (knownSkill(name)) return true;
  const known = locateSkills(name, DICTIONARY);
  const rest = known.reduceRight((text, { start, end }) => text.slice(0, start) + text.slice(end), name);
  const words = rest.split(/[\s/]+/).filter(Boolean);
  // "Google Analytics" and "Microsoft Office" are skills, although the second word alone isn't.
  return startsWithMaker && known.length === 0 ? words.slice(1).every(isQualifier) : words.every(isOrdinary);
}

interface Suggestion {
  name: string;
  /** How sure the words around the name are, from 0 to 4. */
  evidence: number;
  /** How often the post names it. */
  count: number;
}

/** Up to `max` names to offer, the likeliest first. Leaves out what the dictionary and the visitor's own list already have. */
export function suggestSkills(jobText: string, ownSkills: string[] = [], max = 8): string[] {
  const lines = linesToRead(jobText);
  const capitalsCount = capitalsMeanNames(lines);
  const lowerCase = new Set(jobText.match(/(?<![\p{L}\p{N}])\p{Ll}{2,}(?![\p{L}\p{N}])/gu));
  const employers = employerNames(jobText);
  const found = new Map<string, Suggestion>();

  for (const line of lines) {
    const known = locateSkills(line, DICTIONARY);
    for (const list of listsOfNames(line)) {
      const [first, last] = [list[0], list.at(-1)!];
      const before = line.slice(0, first.start);
      const after = line.slice(last.end);
      if (NOT_A_SKILL_BEFORE.some((pattern) => pattern.test(before)) || NOT_A_SKILL_AFTER.test(after)) continue;
      const hasCue = CUE_BEFORE.test(before) || CUE_AFTER.test(after);
      const nearKnown = known.some(({ start, end }) => start >= first.start && end <= last.end);

      for (const { start, end } of list) {
        if (known.some((skill) => skill.start <= start && skill.end >= end)) continue;
        let words = line.slice(start, end).split(" ");
        const startsWithMaker = words.length > 1 && isMaker(words[0]);
        const evidence = (hasCue ? 2 : 0) + (nearKnown ? 1 : 0) + (startsWithMaker ? 1 : 0);

        if (!startsWithMaker) {
          // The first word of a sentence always has a capital, so it only counts in a list: "Zendesk, Intercom or similar".
          const isFirst = /(?:^|[.!?:•–—]\s*|\s-\s+)$/.test(line.slice(0, start)) && !isUnusual(words[0]) && !NAME_START.test(words[0]);
          const isListed = evidence > 0 && words.length === 1 && /^(?:, ?|\/| or | and )\p{Lu}/u.test(line.slice(end));
          if (isFirst && !isListed) words = words.slice(1);
          while (words.length > 0 && isQualifier(words[0])) words.shift();
          while (words.length > 0 && isQualifier(words.at(-1)!)) words.pop();
        }
        const name = words.join(" ").replace(/(?<=\p{Lu}{2})s$/u, ""); // "SOPs" is SOP

        if (name.length < 3 && !(hasCue && /^(?:BI|QA|RN)$/.test(name))) continue;
        if (name.length > 40 || words.length > 4 || addsNothing(name, startsWithMaker)) continue;
        if (employers.some((employer) => name === employer || new RegExp(`^${employer}[ .]`).test(name))) continue;
        if (words.some((word) => isUnusual(word) && !isOrdinary(word))) {
          if (evidence === 0 && !ACRONYM.test(name)) continue;
        } else {
          const isLabel = /^\s*:/.test(after); // "Comfortable with Ambiguity: …"
          if (!capitalsCount || evidence === 0 || isLabel) continue;
          // Written both ways, it's an ordinary word, unless it's a tool with an everyday name.
          const isWord = words.every((word) => lowerCase.has(word.toLowerCase()));
          if (isWord && !startsWithMaker && !(hasCue && isEverydayName(name))) continue;
        }

        const key = name.toLowerCase();
        const entry = found.get(key) ?? { name, evidence, count: 0 };
        found.set(key, { ...entry, evidence: Math.max(entry.evidence, evidence), count: entry.count + 1 });
      }
    }
  }

  // Only offer what the skills check will find once it's added.
  const findable = new Set(findSkills(jobText, [...found.values()].map(({ name }) => name)));
  return [...found.values()]
    .filter(({ name }) => findable.has(name) && !ownSkills.some((skill) => isSameSpelling(skill, name)))
    .sort((a, b) => b.evidence - a.evidence || b.count - a.count)
    .slice(0, max)
    .map(({ name }) => name);
}
