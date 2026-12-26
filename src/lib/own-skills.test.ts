import { afterEach, describe, expect, it, vi } from "vitest";
import { addOwnSkills, loadOwnSkills, OWN_SKILL_LIMITS, saveOwnSkills } from "./own-skills";

describe("addOwnSkills", () => {
  it("adds one skill, or several with commas between them", () => {
    expect(addOwnSkills([], "  Salesforce ")).toEqual({ skills: ["Salesforce"], added: ["Salesforce"], problems: [] });
    expect(addOwnSkills(["Salesforce"], "SAP,  Power   Apps, ").skills).toEqual(["Salesforce", "SAP", "Power Apps"]);
  });

  it("turns down a skill that is already checked, and says so", () => {
    expect(addOwnSkills([], "reactjs, Snowflake")).toEqual({
      skills: ["Snowflake"],
      added: ["Snowflake"],
      problems: ["React is already checked."],
    });
    expect(addOwnSkills(["Power Apps"], "power-apps")).toEqual({
      skills: ["Power Apps"],
      added: [],
      problems: ["Power Apps is already on your list."],
    });
  });

  it("turns down long texts and too many skills", () => {
    expect(addOwnSkills([], "a".repeat(OWN_SKILL_LIMITS.maxChars)).added).toHaveLength(1);
    expect(addOwnSkills([], "a".repeat(OWN_SKILL_LIMITS.maxChars + 1))).toEqual({
      skills: [],
      added: [],
      problems: ["A skill can have at most 40 characters."],
    });
    const full = Array.from({ length: OWN_SKILL_LIMITS.maxSkills }, (_, i) => `Skill ${i}`);
    expect(addOwnSkills(full, "One more, Two more")).toEqual({ skills: full, added: [], problems: ["You can add up to 30 skills."] });
  });

  it("ignores input without a name in it", () => {
    expect(addOwnSkills(["SAP"], " , - ,")).toEqual({ skills: ["SAP"], added: [], problems: [] });
  });
});

describe("saving own skills", () => {
  afterEach(() => vi.unstubAllGlobals());

  function stubStorage(saved: Record<string, string> = {}) {
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => saved[key] ?? null,
      setItem: (key: string, value: string) => (saved[key] = value),
    });
    return saved;
  }

  it("brings them back on the next visit", () => {
    stubStorage();
    expect(loadOwnSkills()).toEqual([]);
    saveOwnSkills(["Salesforce", "S/4HANA"]);
    expect(loadOwnSkills()).toEqual(["Salesforce", "S/4HANA"]);
  });

  it("drops a saved skill once the dictionary knows it, so it isn't counted twice", () => {
    const saved = stubStorage();
    saveOwnSkills(["Salesforce"]);
    for (const key of Object.keys(saved)) saved[key] = saved[key].replace("Salesforce", "Salesforce,React");
    expect(loadOwnSkills()).toEqual(["Salesforce"]);
  });

  it("does without when the browser doesn't allow saving", () => {
    const blocked = () => {
      throw new Error("SecurityError");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
    expect(loadOwnSkills()).toEqual([]);
    expect(() => saveOwnSkills(["Salesforce"])).not.toThrow();
  });
});
