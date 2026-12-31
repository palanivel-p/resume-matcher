import { describe, expect, it } from "vitest";
import { compareRewrite } from "./rewrite-check";

describe("compareRewrite", () => {
  it("finds nothing when the skills and numbers are all still there", () => {
    expect(
      compareRewrite(
        "Built a dashboard in React and TypeScript used by 12,000 learners",
        "Developed a TypeScript and React dashboard serving 12000 learners.",
      ),
    ).toEqual({ added: [], dropped: [] });
  });

  it("reports a skill or number the AI left out", () => {
    const original = "Wrote unit tests with Jest and React Testing Library, raising coverage from 35% to 80%";
    // A real answer from the live site.
    const withoutTool = "Wrote unit tests with Jest, raising coverage from 35% to 80%.";
    expect(compareRewrite(original, withoutTool)).toEqual({ added: [], dropped: ["React"] });

    const withoutNumber = "Wrote unit tests with Jest and React Testing Library, raising coverage to 80%.";
    expect(compareRewrite(original, withoutNumber)).toEqual({ added: [], dropped: ["35"] });
  });

  it("reports a skill or number the AI made up", () => {
    expect(compareRewrite("Built an internal dashboard", "Built a GraphQL dashboard for 1,500 users")).toEqual({
      added: ["GraphQL", "1,500"],
      dropped: [],
    });
  });

  it("checks the visitor's own skills too", () => {
    const original = "Built reports for the sales team";
    expect(compareRewrite(original, "Built Salesforce reports for the sales team", { ownSkills: ["Salesforce"] }).added).toEqual(["Salesforce"]);
  });

  it("reads a number the same in words and digits", () => {
    expect(compareRewrite("Trained 4 new nurses", "Trained four new nurses")).toEqual({ added: [], dropped: [] });
    expect(compareRewrite("Trained new nurses", "Trained three new nurses").added).toEqual(["three"]);
  });

  // Taken from real answers of the AI, before its instructions became stricter.
  it.each([
    [
      "Cared for up to 12 patients per shift on a surgical ward",
      "Delivered safe, evidence-based care to up to 12 patients per shift on a surgical ward.",
      "Deliver safe, evidence-based care to critically ill patients",
      ["safe", "evidence-based"],
    ],
    [
      "Worked with designers in Figma to turn mockups into reusable UI components",
      "Worked with designers to turn Figma mockups into reusable, responsive UI components.",
      "Turn Figma designs into accessible, responsive UI components",
      ["responsive"],
    ],
    [
      "Trained 4 new nurses during their first month",
      "Mentored and trained four new nurses during their first month.",
      "Lead and mentor a multidisciplinary team",
      ["Mentored"],
    ],
  ])("reports claims copied from the job post: %s", (original, rewritten, requirement, added) => {
    expect(compareRewrite(original, rewritten, { requirements: [requirement] })).toEqual({ added, dropped: [] });
  });

  it("reports words that make the work sound bigger, even if the job doesn't use them", () => {
    expect(compareRewrite("Helped plan the weekly rota", "Successfully led weekly rota planning").added).toEqual(["Successfully", "led"]);
    expect(compareRewrite("Led the rota planning", "Led planning of the rota").added).toEqual([]);
  });

  it("reports when the rewrite hides that the work was shared", () => {
    // Real answers from the AI.
    expect(compareRewrite("Helped plan the weekly staff rota", "Planned the weekly staff rota").dropped).toEqual(["Helped"]);
    const original = "Worked with designers in Figma to turn mockups into reusable UI components";
    expect(compareRewrite(original, "Built reusable UI components from Figma mockups").dropped).toEqual(["Worked with designers"]);
    expect(compareRewrite(original, "Turned Figma mockups into reusable UI components with designers").dropped).toEqual([]);
    expect(compareRewrite(original, "Collaborated with designers in Figma on reusable UI components").dropped).toEqual([]);
    expect(compareRewrite("Worked with React on a dashboard", "Built a React dashboard").dropped).toEqual([]);
  });

  it("reports when the rewrite says something was made that the original only used", () => {
    const original = "Connected forms to a Node.js and Express backend with a PostgreSQL database";
    // A real answer from the AI.
    expect(compareRewrite(original, "Built a Node.js and Express backend that connected forms to a PostgreSQL database.").added).toEqual(["Built"]);
    expect(compareRewrite("Made a spreadsheet to track stock", "Created a spreadsheet to track stock").added).toEqual([]);
    expect(compareRewrite("Set up GitHub Actions to run tests", "Implemented GitHub Actions to run tests").added).toEqual([]);
  });

  it("accepts plain synonyms and other forms of the same word", () => {
    const requirements = ["Build and maintain web apps", "Experience with testing and planning"];
    expect(compareRewrite("Made and tested an app, and planned releases", "Built an app with tests and release planning", { requirements })).toEqual({
      added: [],
      dropped: [],
    });
  });

  it("names a borrowed skill once", () => {
    const requirements = ["Experience with GraphQL APIs"];
    expect(compareRewrite("Built a dashboard", "Built a GraphQL dashboard with GraphQL", { requirements }).added).toEqual(["GraphQL"]);
  });

  it("ignores digits that are part of a name", () => {
    expect(compareRewrite("Wrote modern JavaScript (ES6)", "Wrote modern JavaScript")).toEqual({ added: [], dropped: [] });
  });
});
