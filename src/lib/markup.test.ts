import { describe, expect, it } from "vitest";
import { markUpResume, rateLines, type MarkedLine } from "./markup";
import { analyzeMatch, checkSkills } from "./match";
import { extractBullets } from "./text";

/** Stands in for the AI model: two sentences are close when both mention web apps, or both mention cooking. */
const embed = async (texts: string[]) => texts.map((text) => [/web app/i.test(text) ? 1 : 0, /cook/i.test(text) ? 1 : 0]);

const JOB = "- Build web apps with React, TypeScript and GitHub Actions\n- Test web apps with Jest";

const markUp = async (resume: string, job = JOB) => markUpResume(resume, await analyzeMatch(resume, job, embed));
const textOf = (line: MarkedLine) => line.parts.map((part) => part.text).join("");
const skillsIn = (line: MarkedLine) => line.parts.filter((part) => part.skill).map((part) => part.text);

describe("rateLines", () => {
  it("says how well each line fits, and nothing about lines that don't come close", async () => {
    const resume = "• Built web apps for 12 clients\n• Kept web app pages fast. Won a prize.\n• Cooked lunch for the whole team";
    const partly = async (texts: string[]) => texts.map((text) => (/fast/.test(text) ? [0.4, 0.92] : /cook/i.test(text) ? [0, 1] : [1, 0]));
    const lines = rateLines(extractBullets(resume), await analyzeMatch(resume, JOB, partly));
    expect(lines).toEqual([
      { text: "Built web apps for 12 clients", status: "strong" },
      { text: "Kept web app pages fast. Won a prize.", status: "strong" }, // its best sentence counts
      { text: "Cooked lunch for the whole team", status: null },
    ]);
  });

  it("tells a line that partly fits from one that fits well", async () => {
    const resume = "• Kept every page of the shop fast\n• Built web apps for 12 clients";
    const partly = async (texts: string[]) => texts.map((text) => (/fast/.test(text) ? [0.4, 0.92] : [1, 0]));
    const lines = rateLines(extractBullets(`${resume}\n• Another line about web apps`), await analyzeMatch(resume, JOB, partly));
    expect(lines.map((line) => line.status)).toEqual(["partial", "strong", null]); // the last one wasn't compared
  });
});

describe("markUpResume", () => {
  const RESUME = [
    "JANE DOE",
    "Leeds, United Kingdom",
    "EXPERIENCE",
    "• Built web apps with React for 12 clients",
    "• Cooked lunch for the whole team on Fridays",
    "• Wrote the team's guide to Jest and TypeScript",
  ].join("\n");

  it("keeps every line and says which requirement it comes closest to", async () => {
    const lines = await markUp(RESUME);
    expect(lines.map(textOf)).toEqual(RESUME.replaceAll("• ", "").split("\n"));
    expect(lines.map((line) => line.kind)).toEqual(["heading", "text", "heading", "bullet", "bullet", "bullet"]);
    expect(lines[3]).toMatchObject({
      status: "strong",
      requirement: "Build web apps with React, TypeScript and GitHub Actions",
    });
  });

  it("says a bullet matches nothing only when no requirement is close and it names no skill from the job", async () => {
    const [name, address, , , cooking, guide] = await markUp(RESUME);
    expect(cooking).toMatchObject({ status: "none", requirement: null });
    expect(guide.status).toBeNull(); // it names Jest and TypeScript
    expect([name.status, address.status]).toEqual([null, null]); // nobody should be told to shorten their name
  });

  it("says nothing about a line when it's unclear whether it fits", async () => {
    const resume = "• Cut page load time by 40% for all visitors";
    const unsure = async (texts: string[]) => texts.map((text) => (/load time/.test(text) ? [0.3, 0.95] : [1, 0]));
    const [line] = markUpResume(resume, await analyzeMatch(resume, JOB, unsure));
    expect(line).toMatchObject({ status: null, requirement: null });
  });

  it("highlights the skills this job asks for and no others", async () => {
    const [line] = await markUp("• Built web apps with React, Redux and TypeScript");
    expect(line.parts).toEqual([
      { text: "Built web apps with ", skill: false },
      { text: "React", skill: true },
      { text: ", Redux and ", skill: false },
      { text: "TypeScript", skill: true },
    ]);
  });

  it("highlights a skill the visitor added", async () => {
    const resume = "• Built web apps with Storybook and React";
    const job = `${JOB}\n- Know Storybook`;
    const match = await analyzeMatch(resume, job, embed);
    const [line] = markUpResume(resume, { ...match, ...checkSkills(resume, job, match.semanticScore, ["Storybook"]) });
    expect(skillsIn(line)).toEqual(["Storybook", "React"]);
  });

  it("highlights a skill that a line break cut in two", async () => {
    const lines = await markUp("Tools: React, Jest, GitHub\nActions, Figma, Notion");
    expect(lines.map(skillsIn)).toEqual([["React", "Jest", "GitHub"], ["Actions"]]);
  });

  it("uses the best sentence of a line that has several", async () => {
    const [line] = await markUp("• Joined a team of nine people. Built web apps with React. Cooked on Fridays.");
    expect(line.status).toBe("strong");
  });

  it("finds the result of a very long line, which is shortened before it's compared", async () => {
    const [line] = await markUp(`• Built web apps ${"and more web apps ".repeat(30)}`);
    expect(line.status).toBe("strong");
  });

  it("judges long sentences when the résumé has no bullets", async () => {
    const lines = await markUp("Jane Doe, Leeds\nI cooked lunch for the whole team every Friday for two years.");
    expect(lines.map((line) => line.status)).toEqual([null, "none"]);
  });
});
