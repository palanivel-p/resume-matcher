import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EMPTY_DRAFT, findProblem, isEmptyDraft, isReady, isSameText, loadDraft, saveDraft, type Draft } from "./draft";

const DRAFT: Draft = { resume: "• Built web apps", jobs: ["Chef", "Baker"], fileName: "cv.pdf" };

beforeEach(() => {
  const saved = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
    removeItem: (key: string) => saved.delete(key),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("saving a draft", () => {
  it("brings back what was typed", () => {
    expect(loadDraft()).toBeNull();
    saveDraft(DRAFT);
    expect(loadDraft()).toEqual(DRAFT);
  });

  it("forgets it once the boxes are empty", () => {
    saveDraft(DRAFT);
    saveDraft({ resume: "  ", jobs: ["", "\n"], fileName: "cv.pdf" });
    expect(loadDraft()).toBeNull();
  });

  it("ignores something it can't read", () => {
    for (const text of ["{", "[]", '{"resume":1,"jobs":["a"]}', '{"resume":"a","jobs":[]}']) {
      sessionStorage.setItem("draft", text);
      expect(loadDraft()).toBeNull();
    }
  });

  it("does without when the browser doesn't allow saving", () => {
    const refuse = () => {
      throw new DOMException("Access is denied", "SecurityError");
    };
    vi.stubGlobal("sessionStorage", { getItem: refuse, setItem: refuse, removeItem: refuse });
    expect(() => saveDraft(DRAFT)).not.toThrow();
    expect(loadDraft()).toBeNull();
  });
});

describe("findProblem", () => {
  const RESUME = "Jane Doe, cook in a hospital kitchen for eleven years. Trains new staff and plans the menus.";
  const JOB = "Head chef for a school kitchen. Plan the menus, order the food and lead a team of four people.";
  const LINK = "https://jobs.example.com/view/4021889123/?trackingId=" + "a1b2c3".repeat(10);
  const find = (resume: string, ...jobs: string[]) => findProblem({ resume, jobs, fileName: null });

  it("finds nothing wrong with a résumé and a job post, and ignores empty job boxes", () => {
    expect(find(RESUME, JOB)).toBeNull();
    expect(find(RESUME, "", JOB, "  ")).toBeNull();
  });

  it("starts with the résumé", () => {
    expect(find("", "")).toMatchObject({ box: "resume", message: expect.stringContaining("Add your résumé first") });
    expect(find("Jane Doe, cook", JOB)).toMatchObject({ box: "resume", message: expect.stringContaining("too short") });
    expect(find(RESUME, "", "")).toMatchObject({ box: 0, message: "Paste the job post you want to check." });
  });

  it("names the job that's too short, if there are several", () => {
    expect(find(RESUME, "Head chef")?.message).toBe("That's too short to check. Paste the whole job post.");
    expect(find(RESUME, JOB, "Head chef")).toEqual({
      box: 1,
      message: "Job 2 is too short to check. Paste the whole job post, or remove it.",
    });
  });

  it("says so when someone pastes a link instead of the text, however long it is", () => {
    expect(find(RESUME, LINK)).toMatchObject({ box: 0, message: expect.stringContaining("That's only a link. Open it") });
    expect(find(RESUME, JOB, ` ${LINK}\n`)).toMatchObject({ box: 1, message: expect.stringContaining("Job 2 is only a link.") });
    expect(find("www.linkedin.com/in/jane-doe", JOB)).toMatchObject({ box: "resume", message: expect.stringContaining("only a link") });
    expect(find(RESUME, `${JOB}\n${LINK}`)).toBeNull(); // a post with a link in it is fine
    expect(isReady(LINK)).toBe(false);
  });
});

describe("comparing drafts", () => {
  it("goes by the texts and not by the file name", () => {
    expect(isSameText(DRAFT, { ...DRAFT, fileName: null })).toBe(true);
    expect(isSameText(DRAFT, { ...DRAFT, jobs: ["Chef"] })).toBe(false);
    expect(isSameText(DRAFT, { ...DRAFT, resume: "" })).toBe(false);
  });

  it("calls boxes with only spaces empty", () => {
    expect(isEmptyDraft(EMPTY_DRAFT)).toBe(true);
    expect(isEmptyDraft({ ...EMPTY_DRAFT, jobs: ["", " "] })).toBe(true);
    expect(isEmptyDraft({ ...EMPTY_DRAFT, jobs: ["", "Chef"] })).toBe(false);
  });
});
