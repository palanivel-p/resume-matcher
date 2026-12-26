import { describe, expect, it } from "vitest";
import { findSkills, locateSkills } from "./skills";

describe("findSkills", () => {
  it("finds skills whose names contain punctuation", () => {
    expect(findSkills("Built with Node.js, Next.js, C# and C++ on .NET")).toEqual(
      expect.arrayContaining(["Node.js", "Next.js", "C#", "C++", ".NET"]),
    );
  });

  it("doesn't match a skill inside a longer word", () => {
    const found = findSkills("JavaScript developer who pushes to GitHub daily");
    expect(found).toContain("JavaScript");
    expect(found).toContain("GitHub");
    expect(found).not.toContain("Java");
    expect(found).not.toContain("Git");
  });

  it("treats spaces and hyphens the same", () => {
    expect(findSkills("test-driven development and machine-learning")).toEqual(
      expect.arrayContaining(["TDD", "Machine learning"]),
    );
    expect(findSkills("scikit\u2011learn")).toEqual(["scikit-learn"]); // a hyphen that only looks normal
  });

  it("ignores everyday words that share a name with a skill", () => {
    expect(findSkills("You will react quickly, excel at swift delivery and rest well")).toEqual([]);
    expect(findSkills("React, Excel, Swift and REST")).toEqual(
      expect.arrayContaining(["React", "Excel", "Swift", "REST APIs"]),
    );
  });

  it("returns each skill once, under its display name", () => {
    expect(findSkills("React, react.js and ReactJS")).toEqual(["React"]);
  });
});

describe("locateSkills", () => {
  const found = (text: string, names: string[]) => locateSkills(text, names).map(({ start, end }) => text.slice(start, end));

  it("finds every mention, in reading order and with its whole spelling", () => {
    expect(found("Tailwind CSS on React.js, REST APIs, more react.js", ["React", "Tailwind CSS", "REST APIs"])).toEqual([
      "Tailwind CSS",
      "React.js",
      "REST APIs",
      "react.js",
    ]);
  });

  it("only looks for the skills it is given", () => {
    expect(found("GitHub Actions, React and CSS", ["React"])).toEqual(["React"]);
    expect(found("GitHub Actions, React and CSS", [])).toEqual([]);
  });

  it("joins mentions that overlap", () => {
    expect(found("Apps in React Native", ["React", "React Native"])).toEqual(["React Native"]);
    expect(found("Styled with Tailwind CSS", ["CSS", "Tailwind CSS"])).toEqual(["Tailwind CSS"]);
  });
});
