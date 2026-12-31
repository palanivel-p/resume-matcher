import { describe, expect, it } from "vitest";
import { findSkills, knownSkill, locateSkills, SKILLS } from "./skills";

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

  it("knows skills from outside software", () => {
    expect(findSkills("Handled cash, stock control and customer service in a shop")).toEqual(["Customer service", "Cash handling", "Inventory management"]);
    expect(findSkills("Registered nurse: wound care, vital signs and EHR notes")).toEqual(["Nursing", "Electronic health records", "Vital signs", "Wound care"]);
    expect(findSkills("Month-end reconciliations in Xero and SAP under IFRS")).toEqual(["Xero", "SAP", "Reconciliation", "IFRS"]);
  });

  it("doesn't take the small print of a job post for skills", () => {
    const smallPrint = "Our Talent Acquisition team handles your data under the GDPR. Follow us on social media. We reshape logistics.";
    expect(findSkills(smallPrint)).toEqual([]);
    expect(findSkills("The after effects of a workday, and an illustrator of children's books")).toEqual([]);
  });

  it("has every skill and spelling only once", () => {
    const spellings = SKILLS.flatMap(({ aliases = [], exactCase = [] }) => [...new Set([...aliases, ...exactCase].map((s) => s.toLowerCase()))]);
    expect(spellings.filter((s, i) => spellings.indexOf(s) !== i)).toEqual([]);
    expect(new Set(SKILLS.map(({ name }) => name)).size).toBe(SKILLS.length);
  });

  it("finds a name with a slash in it", () => {
    expect(findSkills("Plan and run A/B tests")).toEqual(["A/B testing"]);
  });
});

describe("findSkills with a visitor's own skills", () => {
  it("finds them as written, in any capitalisation", () => {
    expect(findSkills("Daily work in PIPEDRIVE, power-apps and SQL", ["Pipedrive", "Power Apps"])).toEqual([
      "SQL",
      "Pipedrive",
      "Power Apps",
    ]);
  });

  it("doesn't find them inside a longer word", () => {
    expect(findSkills("Presales and pipedrives", ["Sales", "Pipedrive"])).toEqual([]);
  });

  it("only finds short names in capitals when they're written that way", () => {
    expect(findSkills("Keep it safe and send us a spss", ["IT", "SAFe", "US", "SPSS"])).toEqual([]);
    expect(findSkills("IT support for SPSS in a SAFe team", ["IT", "SAFe", "SPSS"])).toEqual(["IT", "SAFe", "SPSS"]);
    expect(findSkills("Lean and miro boards", ["lean", "Miro"])).toEqual(["lean", "Miro"]);
  });

  it("finds an abbreviation with and without the s of the plural", () => {
    expect(findSkills("Write SOPs and one HL7-DRG", ["SOP", "HL7-DRGs"])).toEqual(["SOP", "HL7-DRGs"]);
    expect(findSkills("Clean up the sops", ["SOP"])).toEqual([]);
  });

  it("only finds tools with an everyday name when it has a capital", () => {
    expect(findSkills("Read balance sheets, in other words outreach", ["Sheets", "Word", "Outreach"])).toEqual([]);
    expect(findSkills("Work in Sheets and WORD", ["Sheets", "Word"])).toEqual(["Sheets", "Word"]);
    expect(findSkills("Keep the sheets tidy", ["sheets"])).toEqual(["sheets"]); // typed in lower case, so that's what they mean
  });
});

describe("knownSkill", () => {
  it("knows a skill by any of its spellings, whatever the capitals and hyphens", () => {
    expect(["react", "ReactJS", "Material-UI", "material ui", "rest"].map(knownSkill)).toEqual([
      "React",
      "React",
      "Material UI",
      "Material UI",
      "REST APIs",
    ]);
  });

  it("doesn't mistake a longer name for the skill inside it", () => {
    expect(knownSkill("React Testing Library")).toBeNull();
    expect(knownSkill("Pipedrive")).toBeNull();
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

  it("looks for a name that isn't in the dictionary as it's written", () => {
    expect(found("Pipedrive, React and pipedrive", ["Pipedrive"])).toEqual(["Pipedrive", "pipedrive"]);
  });

  it("joins mentions that overlap", () => {
    expect(found("Apps in React Native", ["React", "React Native"])).toEqual(["React Native"]);
    expect(found("Styled with Tailwind CSS", ["CSS", "Tailwind CSS"])).toEqual(["Tailwind CSS"]);
  });
});
