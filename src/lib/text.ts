/**
 * Plain-text helpers shared by the matcher and the bullet picker.
 * Pure functions only, so they run (and are tested) the same in the browser and in Node.
 */

export interface Paragraph {
  text: string;
  /** True when the paragraph started with a bullet marker (•, -, *, 1. ...). */
  bullet: boolean;
}

// Symbol markers may touch the text ("•Built ..."); dashes, stars and numbers need a space after them.
export const BULLET_RE = /^\s*(?:[•●▪◦‣∙·○■□➢►✓✔]\s*|[-–—*]\s+|\d{1,2}[.)]\s+)/;
const ENDS_SENTENCE = /[.!?:]$/;
const ENDS_WITH_CONNECTOR = /(?:[,;&/–-]|\b(?:and|or|with|to|of|for|in|on|the|a|an|using|by|across|including))$/i;
const STARTS_LIKE_CONTINUATION = /^[a-z0-9(%$&]/;

export function normalizeWhitespace(s: string): string {
  return s.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
}

export function wordCount(s: string): number {
  return s.split(" ").filter(Boolean).length;
}

/** True for short title-like lines such as "EXPERIENCE" or "Requirements:". */
export function looksLikeHeading(line: string): boolean {
  const words = wordCount(line);
  if (words === 0 || words > 6) return false;
  if (line.endsWith(":")) return true;
  const letters = line.replace(/[^A-Za-z]/g, "");
  return letters.length >= 3 && letters === letters.toUpperCase();
}

/**
 * Turn raw text into paragraphs. PDF text arrives one visual line at a time, so a
 * bullet that wraps onto a second line is joined back together when the second
 * line clearly continues the first (starts in lower case, or the first line ends
 * mid-phrase with a comma or "and").
 */
export function toParagraphs(text: string): Paragraph[] {
  const paragraphs: Paragraph[] = [];
  let current: Paragraph | null = null;

  for (const raw of text.split(/\r?\n/)) {
    const line = normalizeWhitespace(raw);
    if (!line) {
      current = null; // a blank line always ends the paragraph
      continue;
    }

    if (BULLET_RE.test(line)) {
      current = { text: normalizeWhitespace(line.replace(BULLET_RE, "")), bullet: true };
      paragraphs.push(current);
      continue;
    }

    const continues =
      current !== null &&
      !looksLikeHeading(line) &&
      !looksLikeHeading(current.text) &&
      (current.text === "" || // a lone "•" on its own line
        (!ENDS_SENTENCE.test(current.text) &&
          (STARTS_LIKE_CONTINUATION.test(line) || ENDS_WITH_CONNECTOR.test(current.text))));

    if (continues && current) {
      current.text = current.text ? `${current.text} ${line}` : line;
    } else {
      current = { text: line, bullet: false };
      paragraphs.push(current);
    }
  }

  return mergeUnfinishedBullets(paragraphs.filter((p) => p.text.length > 0));
}

const ENDS_WITH_FULL_STOP = /[.!?]$/;

/**
 * When a résumé ends its bullets with a full stop, a bullet without one was cut
 * off by a line wrap, even if the next line starts with a capital
 * ("...Google Wallet and WhatsApp" + "Cloud API for order notifications.").
 */
function mergeUnfinishedBullets(paragraphs: Paragraph[]): Paragraph[] {
  const bullets = paragraphs.filter((p) => p.bullet);
  const finished = bullets.filter((p) => ENDS_WITH_FULL_STOP.test(p.text)).length;
  if (bullets.length < 3 || finished / bullets.length < 0.6) return paragraphs;

  const merged: Paragraph[] = [];
  for (const paragraph of paragraphs) {
    const previous = merged.at(-1);
    if (
      previous?.bullet &&
      !paragraph.bullet &&
      !ENDS_WITH_FULL_STOP.test(previous.text) &&
      !looksLikeHeading(paragraph.text)
    ) {
      previous.text = `${previous.text} ${paragraph.text}`;
    } else {
      merged.push({ ...paragraph });
    }
  }
  return merged;
}

/** Split a paragraph into sentences without breaking "Node.js" or "e.g. React". */
export function splitSentences(paragraph: string): string[] {
  return paragraph
    .split(/(?<=[.!?])\s+(?=[A-Z(])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

interface ChunkOptions {
  minWords?: number;
  maxWords?: number;
  maxChunks?: number;
}

function clipWords(s: string, maxWords: number): string {
  const words = s.split(" ");
  return words.length > maxWords ? words.slice(0, maxWords).join(" ") : s;
}

/** The sentence-sized pieces of some paragraphs, without repeats. */
export function collectChunks(
  paragraphs: Paragraph[],
  { minWords = 4, maxWords = 60, maxChunks = 150 }: ChunkOptions = {},
): string[] {
  const seen = new Set<string>();
  const chunks: string[] = [];
  for (const { text } of paragraphs) {
    for (const sentence of splitSentences(text)) {
      if (wordCount(sentence) < minWords) continue;
      const chunk = clipWords(sentence, maxWords);
      const key = chunk.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      chunks.push(chunk);
      if (chunks.length >= maxChunks) return chunks;
    }
  }
  return chunks;
}

/** Sentence-sized pieces of any text, ready to embed. */
export function splitIntoChunks(text: string, options: ChunkOptions = {}): string[] {
  return collectChunks(toParagraphs(text), options);
}

// Job-post sections that describe the company or the perks, not the candidate.
const SKIP_SECTION =
  /\b(about (us|the company|the team|our company)|who we are|benefits|perks|what we offer|we offer|compensation|salary|equal opportunity|how to apply|application process|our values|our mission)\b/i;
const SKIP_SENTENCE = /\b(equal opportunity|we offer|benefits include|salary|compensation|apply now|visa sponsorship)\b/i;
const KNOWN_SECTION =
  /\b(responsibilities|requirements|qualifications|what you('|’)?ll do|what you will do|what you bring|what we('|’)?re looking for|you have|nice to have|bonus points|preferred|must have|skills|the role|about the role|job description|key duties)\b/i;

function isSectionHeading(paragraph: Paragraph): boolean {
  if (paragraph.bullet) return false;
  if (looksLikeHeading(paragraph.text)) return true;
  return (
    wordCount(paragraph.text) <= 6 &&
    !ENDS_SENTENCE.test(paragraph.text) &&
    (KNOWN_SECTION.test(paragraph.text) || SKIP_SECTION.test(paragraph.text))
  );
}

/**
 * Pull the lines of a job post that describe what the candidate should have or do.
 * Sections like "About us" or "Benefits" are skipped. When the post uses bullets,
 * only the bullets are kept, since that is where requirements almost always live.
 */
export function extractRequirements(jobText: string, maxRequirements = 40, minWords = 3): string[] {
  const kept: Paragraph[] = [];
  let skipping = false;

  for (const paragraph of toParagraphs(jobText)) {
    if (isSectionHeading(paragraph)) {
      skipping = SKIP_SECTION.test(paragraph.text);
      continue;
    }
    if (skipping || SKIP_SENTENCE.test(paragraph.text)) continue;
    kept.push(paragraph);
  }

  const bullets = kept.filter((p) => p.bullet);
  const source = bullets.length >= 4 ? bullets : kept;
  return collectChunks(source, { minWords, maxChunks: maxRequirements });
}

// Headings that job sites put above the title, and labels in front of it.
const NOT_A_TITLE =
  /^(?:about (?:us|the (?:job|role|position|company))|(?:full )?job (?:description|details|summary|overview)|description|overview|the role|who we are)\s*:?$/i;
const TITLE_LABEL = /^(?:job title|title|position|role)\s*[:–-]\s*/i;

/** A short name for a job post: its first line, unless that's only a heading like "About the job". */
export function jobTitle(jobText: string, maxLength = 80): string | null {
  const line = jobText
    .split(/\r?\n/)
    .map((raw) => normalizeWhitespace(raw).replace(BULLET_RE, "").replace(TITLE_LABEL, ""))
    .find((candidate) => candidate && !NOT_A_TITLE.test(candidate));
  if (!line) return null;
  return line.length > maxLength ? `${line.slice(0, maxLength - 1).trimEnd()}…` : line;
}

const CONTACT_INFO = /@|https?:\/\/|www\.|\+?\d[\d\s()-]{7,}\d/;

/**
 * Résumé lines worth rewriting: bulleted achievements first; if the résumé has
 * no bullet markers, fall back to its longer sentences.
 */
export function extractBullets(resumeText: string, maxBullets = 30): string[] {
  const paragraphs = toParagraphs(resumeText);
  const seen = new Set<string>();
  const pick = (candidates: string[], minWords: number) =>
    candidates.filter((text) => {
      const key = text.toLowerCase();
      if (wordCount(text) < minWords || CONTACT_INFO.test(text) || seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  const bullets = pick(
    paragraphs.filter((p) => p.bullet).map((p) => p.text),
    5,
  );
  if (bullets.length >= 3) return bullets.slice(0, maxBullets);

  const sentences = pick(
    paragraphs.filter((p) => !p.bullet).flatMap((p) => splitSentences(p.text)),
    8,
  );
  return [...bullets, ...sentences].slice(0, maxBullets);
}
