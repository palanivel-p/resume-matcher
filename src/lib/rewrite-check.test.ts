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
    expect(compareRewrite(original, "Built Salesforce reports for the sales team", ["Salesforce"]).added).toEqual(["Salesforce"]);
  });

  it("ignores digits that are part of a name", () => {
    expect(compareRewrite("Wrote modern JavaScript (ES6)", "Wrote modern JavaScript")).toEqual({ added: [], dropped: [] });
  });
});
