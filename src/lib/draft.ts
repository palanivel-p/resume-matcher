/**
 * What a visitor typed, kept so that reloading the page doesn't lose it. It stays in this tab, is gone
 * once the tab is closed, and is never sent anywhere.
 */

export interface Draft {
  resume: string;
  /** One text per job. There's always at least one box, which can be empty. */
  jobs: string[];
  /** The file the résumé was read from. */
  fileName: string | null;
}

export const EMPTY_DRAFT: Draft = { resume: "", jobs: [""], fileName: null };

const STORAGE_KEY = "draft";

export const isEmptyDraft = ({ resume, jobs }: Draft) => !resume.trim() && !jobs.some((job) => job.trim());

const MIN_CHARS = 80;
const isLink = (text: string) => /^(?:https?:\/\/|www\.)\S+$/i.test(text.trim());

/** Enough text to be a résumé or a job post. */
export const isReady = (text: string) => text.trim().length >= MIN_CHARS && !isLink(text);

/** What keeps a check from starting: the box it's about (the résumé, or a job by its place in the list) and what to do. */
export interface Problem {
  box: "resume" | number;
  message: string;
}

export function findProblem({ resume, jobs }: Draft): Problem | null {
  if (!resume.trim()) return { box: "resume", message: "Add your résumé first: upload a file or paste its text." };
  if (isLink(resume)) return { box: "resume", message: "That's only a link. Upload your résumé as a file, or paste its text." };
  if (!isReady(resume)) return { box: "resume", message: "That's too short for a résumé. Paste all of its text." };
  if (!jobs.some((job) => job.trim())) return { box: 0, message: "Paste the job post you want to check." };

  const box = jobs.findIndex((job) => job.trim() && !isReady(job));
  if (box < 0) return null;
  const it = jobs.length > 1 ? `Job ${box + 1} is` : "That's";
  if (isLink(jobs[box])) return { box, message: `${it} only a link. Open it, copy the text of the job post and paste it here.` };
  return { box, message: `${it} too short to check. Paste the whole job post${jobs.length > 1 ? ", or remove it" : ""}.` };
}

/** Same texts, whatever file they came from. */
export const isSameText = (a: Draft, b: Draft) => a.resume === b.resume && a.jobs.join("\0") === b.jobs.join("\0");

export function loadDraft(): Draft | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null") as Partial<Draft> | null;
    if (typeof saved?.resume !== "string" || !Array.isArray(saved.jobs) || saved.jobs.length === 0) return null;
    return { resume: saved.resume, jobs: saved.jobs.map(String), fileName: saved.fileName ?? null };
  } catch {
    return null; // the browser doesn't allow saving, or something else wrote there
  }
}

export function saveDraft(draft: Draft): void {
  try {
    if (isEmptyDraft(draft)) sessionStorage.removeItem(STORAGE_KEY);
    else sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // The browser doesn't allow saving, so a reload starts with empty boxes.
  }
}
