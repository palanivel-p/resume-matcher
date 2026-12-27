import { RESUME_CHUNKS, THRESHOLDS, type CoverageStatus, type MatchResult, type SentenceResult } from "./match";
import { locateSkills, type TextRange } from "./skills";
import { collectChunks, extractBullets, looksLikeHeading, splitSentences, toParagraphs, type Paragraph } from "./text";

/** "none" is for a line about the person's work that matches nothing in the job post. */
export type LineStatus = Exclude<CoverageStatus, "gap"> | "none";

export interface MarkedLine {
  kind: "heading" | "bullet" | "text";
  /** The line's text, cut so that each skill the job asks for is a piece of its own. */
  parts: { text: string; skill: boolean }[];
  /**
   * How close it comes to something the job asks for. Null when that's unclear, and for lines that
   * don't have to match anything, like a name, a date or a heading.
   */
  status: LineStatus | null;
  /** The requirement the line comes closest to, when one is close enough. */
  requirement: string | null;
}

/** Cut a line at the edges of the skills in it. `start` is where the line begins in the text the skills were found in. */
function cut(line: string, start: number, skills: TextRange[]): MarkedLine["parts"] {
  const parts: MarkedLine["parts"] = [];
  let done = 0;
  for (const skill of skills) {
    const from = Math.max(skill.start - start, 0);
    const to = Math.min(skill.end - start, line.length);
    if (to <= from) continue; // it's in another line
    if (from > done) parts.push({ text: line.slice(done, from), skill: false });
    parts.push({ text: line.slice(from, to), skill: true });
    done = to;
  }
  if (done < line.length) parts.push({ text: line.slice(done), skill: false });
  return parts;
}

/** Looks up how the best sentence in a paragraph of the résumé did for the job. */
function resultFinder(match: MatchResult): (paragraph: Paragraph) => SentenceResult | undefined {
  const results = new Map(match.sentences.map((result) => [result.sentence.toLowerCase(), result]));
  return (paragraph) =>
    collectChunks([paragraph], RESUME_CHUNKS)
      .flatMap((sentence) => results.get(sentence.toLowerCase()) ?? [])
      .sort((a, b) => b.similarity - a.similarity)
      .at(0);
}

/** A line that can be rewritten, and how well it fits the job as it is. Null when it doesn't come close, or that's unclear. */
export interface RatedLine {
  text: string;
  status: Exclude<CoverageStatus, "gap"> | null;
}

export function rateLines(lines: string[], match: MatchResult): RatedLine[] {
  const find = resultFinder(match);
  return lines.map((text) => {
    const status = find({ text, bullet: true })?.status;
    return { text, status: status === undefined || status === "gap" ? null : status };
  });
}

/** The analysed résumé, line by line, with what each line does for one job. */
export function markUpResume(resumeText: string, match: MatchResult): MarkedLine[] {
  const paragraphs = toParagraphs(resumeText);
  // Search the whole text at once: a line break can fall inside a skill, as in "GitHub" + "Actions".
  const skills = locateSkills(paragraphs.map((p) => p.text).join("\n"), match.matchedSkills);
  const workLines = new Set(extractBullets(resumeText, Infinity));
  const find = resultFinder(match);

  let start = 0;
  return paragraphs.map((paragraph) => {
    const { text, bullet } = paragraph;
    const parts = cut(text, start, skills);
    start += text.length + 1;

    if (!bullet && looksLikeHeading(text)) return { kind: "heading", parts, status: null, requirement: null };
    const kind = bullet ? "bullet" : "text";
    const result = find(paragraph);
    if (result && result.status !== "gap") return { kind, parts, status: result.status, requirement: result.requirement };

    const isWork = workLines.has(text) || splitSentences(text).some((sentence) => workLines.has(sentence));
    const isUnrelated = result !== undefined && result.similarity < THRESHOLDS.unrelated && !parts.some((part) => part.skill);
    return { kind, parts, status: isWork && isUnrelated ? "none" : null, requirement: null };
  });
}
