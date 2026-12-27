import { describe, expect, it, vi } from "vitest";
import { commonGaps, rankJobs, withOwnSkills, type RankedJob } from "./compare";
import { analyzeMatch, MatchInputError } from "./match";

/** Stands in for the AI model: two sentences are close when both mention web apps, or both mention cooking. */
const embed = async (texts: string[]) => texts.map((text) => [/web app/i.test(text) ? 1 : 0, /cook/i.test(text) ? 1 : 0]);

const RESUME = "• Built web apps with React and TypeScript\n• Tested web apps with Jest";
const CHEF = "Head Chef, Blue Door\nRequirements\n- Cook dinner for 80 guests\n- Plan a new menu every week";
const FRONTEND = "Frontend Developer, Pixel Works\nRequirements\n- Build web apps with React\n- Run web apps on AWS";

describe("rankJobs", () => {
  it("puts the best match first and remembers which job it was", async () => {
    const ranked = await rankJobs(RESUME, [CHEF, FRONTEND], embed);
    expect(ranked.map(({ number, title }) => ({ number, title }))).toEqual([
      { number: 2, title: "Frontend Developer, Pixel Works" },
      { number: 1, title: "Head Chef, Blue Door" },
    ]);
  });

  it("scores each job as if it were the only one", async () => {
    const [best, other] = await rankJobs(RESUME, [CHEF, FRONTEND], embed);
    expect(best.match).toEqual(await analyzeMatch(RESUME, FRONTEND, embed));
    expect(other.match).toEqual(await analyzeMatch(RESUME, CHEF, embed));
  });

  it("says which job can't be read, before running the model", async () => {
    const model = vi.fn(embed);
    const ranking = rankJobs(RESUME, [FRONTEND, "About us\nWe are a friendly team of forty people."], model);
    await expect(ranking).rejects.toThrow(MatchInputError);
    await expect(ranking).rejects.toThrow("requirements in job 2");
    expect(model).not.toHaveBeenCalled();
  });
});

describe("withOwnSkills", () => {
  const OFFICE = "- Run web apps, Salesforce, SAP and Kubernetes";
  const WEB = "- Build web apps with React, HL7 and FHIR";
  const OWN = ["Salesforce", "SAP", "HL7", "FHIR"];
  const resume = `${RESUME}\n• Used web apps like Salesforce and SAP every day`;
  const summary = (jobs: RankedJob[]) => jobs.map(({ number, match }) => ({ number, skills: match.skillScore, score: match.score }));

  it("counts them in every job and ranks the jobs again", async () => {
    const jobs = await rankJobs(resume, [OFFICE, WEB], embed);
    expect(summary(jobs)).toEqual([
      { number: 2, skills: 100, score: 100 },
      { number: 1, skills: 0, score: 88 },
    ]);
    const [first, second] = withOwnSkills(resume, jobs, OWN);
    expect(summary([first, second])).toEqual([
      { number: 1, skills: 67, score: 88 },
      { number: 2, skills: 33, score: 76 },
    ]);
    expect(first.match).toMatchObject({ matchedSkills: ["Salesforce", "SAP"], missingSkills: ["Kubernetes"] });
    expect(second.match.extraSkills).toEqual(["TypeScript", "Jest", "Salesforce", "SAP"]);
  });

  it("changes nothing else, and nothing at all without own skills", async () => {
    const jobs = await rankJobs(resume, [OFFICE, WEB], embed);
    expect(withOwnSkills(resume, jobs, [])).toEqual(jobs);
    const parts = (job: RankedJob) => [job.title, job.match.semanticScore, job.match.requirements, job.match.sentences];
    expect(withOwnSkills(resume, jobs, OWN).map(parts)).toEqual([jobs[1], jobs[0]].map(parts));
  });

  it("keeps jobs with the same score in the order of the form", async () => {
    const [first, second] = await rankJobs(resume, [WEB, WEB], embed);
    expect(withOwnSkills(resume, [second, first], ["Salesforce"]).map((job) => job.number)).toEqual([1, 2]);
  });
});

describe("commonGaps", () => {
  it("lists missing skills that more than one job asks for, most wanted first", async () => {
    const jobs = [
      "- Build web apps with React, GraphQL and AWS",
      "- Run web apps on AWS with Kubernetes",
      "- Design web apps around GraphQL and AWS",
    ];
    expect(commonGaps(await rankJobs(RESUME, jobs, embed))).toEqual([
      { skill: "AWS", count: 3 },
      { skill: "GraphQL", count: 2 },
    ]);
  });
});
