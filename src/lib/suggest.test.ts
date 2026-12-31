import { describe, expect, it } from "vitest";
import { SAMPLE_JOBS } from "./sample";
import { findSkills } from "./skills";
import { suggestSkills } from "./suggest";

/** A job post with these requirements. */
const post = (...lines: string[]) =>
  ["Team Member", "", "Requirements", ...lines.map((line) => `- ${line}`), "- Work well with others", "- Learn new things quickly"].join("\n");
const suggest = (...lines: string[]) => suggestSkills(post(...lines));

describe("suggestSkills", () => {
  it("finds tools, standards and languages that the dictionary doesn't have", () => {
    expect(suggest("Experience with Pipedrive and other tools")).toEqual(["Pipedrive"]);
    expect(suggest("Knowledge of food safety rules such as GMP and ISO 22000")).toEqual(["GMP", "ISO 22000"]);
    expect(suggest("Fluent in German or Dutch")).toEqual(["German", "Dutch"]);
  });

  it("leaves out what the dictionary and the visitor's own list already have", () => {
    expect(suggest("Experience with React, Docker and Postgres")).toEqual([]);
    expect(suggestSkills(post("Experience with Pipedrive, SPSS and Power Apps"), ["pipedrive", "power-apps"])).toEqual(["SPSS"]);
  });

  it("goes by the words around a name", () => {
    expect(suggest("Work with our Growth Marketing team and visit Lisbon twice a year")).toEqual([]);
    expect(suggest("Partner with Finance, Legal and Merchandising")).toEqual([]);
    expect(suggest("Degree in Architecture, Philosophy or similar", "BS in Mechanical Engineering preferred")).toEqual([]);
    expect(suggest("Licensed in Oregon")).toEqual([]);
  });

  it("trusts a list with a known skill in it", () => {
    expect(suggest("Build dashboards in Tableau, Looker or Metabase")).toEqual(["Looker", "Metabase"]);
  });

  it("reads names separated by a slash, and names with an 'of' or a number in them", () => {
    expect(suggest("Experience with Freshdesk/Intercom")).toEqual(["Freshdesk", "Intercom"]);
    expect(suggest("Experience with SOC 2, ISO 27001 and S/4HANA")).toEqual(["SOC 2", "ISO 27001", "S/4HANA"]);
    expect(suggest("Sales methods such as Command of the Message")).toEqual(["Command of the Message"]);
    expect(suggest("Experience with SPSS 5 years or more")).toEqual(["SPSS"]);
  });

  it("ignores the capital at the start of a sentence, but not in names that always have one", () => {
    expect(suggest("Hands-on experience in a busy shop", "Relevant certifications are a plus")).toEqual([]);
    expect(suggest("Leverage Pipedrive, or similar tools")).toEqual(["Pipedrive"]);
    expect(suggest("BigCommerce experience is a plus")).toEqual(["BigCommerce"]);
    expect(suggest("Freshdesk, Intercom or similar")).toEqual(["Freshdesk", "Intercom"]);
  });

  it("keeps the maker with the product, but doesn't suggest the maker alone", () => {
    expect(suggest("Experience with Google Tag Manager and Microsoft Dynamics")).toEqual(["Google Tag Manager", "Microsoft Dynamics"]);
    expect(suggest("Experience at companies like Google", "Experience with Google")).toEqual([]);
  });

  it("drops job titles and other words around a name", () => {
    expect(suggest("Experience as a Senior Pipedrive Administrator")).toEqual(["Pipedrive"]);
    expect(suggest("Experience as a Senior Python Developer")).toEqual([]);
    expect(suggest("Experience with AI-powered ERP tools")).toEqual(["ERP"]);
  });

  it("leaves out the employer and its products", () => {
    const jobText = `${post("Experience with Acme Cloud and Freshdesk", "Know the Acme style")}\n\nAbout us\nJoin Acme and grow with us.`;
    expect(suggestSkills(jobText)).toEqual(["Freshdesk"]);
  });

  it("leaves out words that the post also writes in lower case, unless they're tools with an everyday name", () => {
    expect(suggest("Experience with Merchandising", "Good at merchandising a shop floor")).toEqual([]);
    expect(suggest("Experience with Sheets", "Read balance sheets")).toEqual(["Sheets"]);
  });

  it("doesn't take perks for skills", () => {
    expect(suggest("Discounts on brands like Nike", "Health insurance through Cigna or similar", "Wellbeing apps like Headspace")).toEqual([]);
  });

  it("reads short lines, and names below each other as one list", () => {
    expect(suggest("BigCommerce experience")).toEqual(["BigCommerce"]);
    expect(suggest("Excel", "FreshBooks", "Freshdesk")).toEqual(["FreshBooks", "Freshdesk"]);
    expect(suggest("Teamwork", "Punctuality", "JD1008")).toEqual([]);
  });

  it("only trusts unusual names where every noun has a capital, as in German", () => {
    const line = "Du planst mit Excel, Tabellen und Berichten die Lieferungen aus dem Lager in unsere Filialen";
    const german = post(...["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag"].map((day) => `${line} am ${day}`), "Gute Kenntnisse in SPSS");
    expect(suggestSkills(german)).toEqual(["SPSS"]);
  });

  it("suggests acronyms even without other clues, after the surer ones", () => {
    expect(suggest("Write clear SOPs and keep them up to date", "Experience with Freshdesk")).toEqual(["Freshdesk", "SOP"]);
  });

  it("puts the likeliest first and stops at the limit", () => {
    const tools = ["Todoist", "Teamwork.com", "Airtable", "Miro", "Coda", "Basecamp", "Wrike", "Smartsheet", "Clickup"];
    const jobText = post(`Experience with ${tools.join(", ")}`);
    expect(suggestSkills(jobText)).toEqual(tools.slice(0, 8));
    // Adding one makes room for the next.
    expect(suggestSkills(jobText, ["Todoist"])).toEqual(tools.slice(1));
  });

  it("only suggests what the skills check will find", () => {
    const jobText = post("Experience with EKGs/ECGs, MS-DRGs and P&L", "Certified in Lean Six Sigma", "Tools like .NET MAUI and Outreach.io");
    const names = suggestSkills(jobText);
    expect([...names].sort()).toEqual([".NET MAUI", "ECG", "EKG", "Lean Six Sigma", "MS-DRG", "Outreach.io", "P&L"]);
    expect(findSkills(jobText, names)).toEqual(expect.arrayContaining(names));
  });

  it("has nothing to suggest for an empty post", () => {
    expect(suggestSkills("")).toEqual([]);
    expect(suggestSkills("React\nTypeScript")).toEqual([]);
  });

  it("isn't held up by a huge text without spaces", () => {
    expect(suggest("A".repeat(200_000), "A/B/".repeat(50_000), "Experience with Freshdesk")).toEqual(["Freshdesk"]);
  });

  it("has something to show for each of the sample jobs", () => {
    expect(SAMPLE_JOBS.map((job) => suggestSkills(job))).toEqual([["Memcached"], ["HL7", "FHIR"], ["Looker"]]);
  });
});
