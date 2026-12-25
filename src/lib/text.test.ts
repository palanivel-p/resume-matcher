import { describe, expect, it } from "vitest";
import { SAMPLE_JOB, SAMPLE_RESUME } from "./sample";
import { extractBullets, extractRequirements, jobTitle, splitIntoChunks, splitSentences, toParagraphs } from "./text";

describe("toParagraphs", () => {
  it("joins a bullet that wrapped onto a second line", () => {
    const text = "• Built a dashboard in React used by\n12,000 learners each week\n• Cut load time by 40%";
    expect(toParagraphs(text)).toEqual([
      { text: "Built a dashboard in React used by 12,000 learners each week", bullet: true },
      { text: "Cut load time by 40%", bullet: true },
    ]);
  });

  it("starts a new paragraph at a heading instead of gluing it to the last bullet", () => {
    const text = "• Wrote unit tests with Jest\nEDUCATION\nB.Sc. Computer Science";
    expect(toParagraphs(text).map((p) => p.text)).toEqual([
      "Wrote unit tests with Jest",
      "EDUCATION",
      "B.Sc. Computer Science",
    ]);
  });

  it("joins a capitalised second line when the résumé's bullets normally end with a full stop", () => {
    const text = [
      "● Built secure REST APIs for mobile apps.",
      "● Integrated payment gateways, Apple Wallet and WhatsApp",
      "Cloud API for order notifications.",
      "● Optimised MySQL queries.",
      "Junior Web Developer -- GB Tech Corp",
    ].join("\n");
    expect(toParagraphs(text).map((p) => p.text)).toEqual([
      "Built secure REST APIs for mobile apps.",
      "Integrated payment gateways, Apple Wallet and WhatsApp Cloud API for order notifications.",
      "Optimised MySQL queries.",
      "Junior Web Developer -- GB Tech Corp",
    ]);
  });

  it("handles a bullet symbol that sits alone on its own line", () => {
    expect(toParagraphs("•\nLed the move to TypeScript")).toEqual([{ text: "Led the move to TypeScript", bullet: true }]);
  });
});

describe("splitSentences", () => {
  it("splits on sentence ends but not inside names like Node.js", () => {
    expect(splitSentences("Built APIs in Node.js and Express. Then moved them to AWS.")).toEqual([
      "Built APIs in Node.js and Express.",
      "Then moved them to AWS.",
    ]);
  });
});

describe("splitIntoChunks", () => {
  it("drops short fragments and duplicates", () => {
    expect(splitIntoChunks("Hi there\n- Shipped a payments page\n- Shipped a payments page")).toEqual([
      "Shipped a payments page",
    ]);
  });
});

describe("extractRequirements", () => {
  const requirements = extractRequirements(SAMPLE_JOB);

  it("keeps the bullets that describe the candidate", () => {
    expect(requirements).toContain("3+ years of professional experience with React and TypeScript");
    expect(requirements).toContain("Experience with Docker and AWS");
  });

  it("skips the company blurb, perks and legal boilerplate", () => {
    const all = requirements.join(" ");
    expect(all).not.toMatch(/remote-first|home-office|paid leave|equal opportunity/);
  });

  it("falls back to plain lines when the post has no bullets", () => {
    expect(extractRequirements("We need someone who has shipped React apps to production.")).toEqual([
      "We need someone who has shipped React apps to production.",
    ]);
  });
});

describe("jobTitle", () => {
  it("is the first line of the post", () => {
    expect(jobTitle(SAMPLE_JOB)).toBe("Frontend Engineer (React) — Northwind Health (fictional)");
  });

  it("skips headings and labels that job sites add", () => {
    expect(jobTitle("About the job\n\nJob title: Senior React Developer\nWe build maps.")).toBe("Senior React Developer");
  });

  it("shortens a post that opens with a long sentence", () => {
    const title = jobTitle(`We are looking for ${"a very experienced ".repeat(10)}developer`);
    expect(title).toHaveLength(80);
    expect(title).toMatch(/^We are looking for .*…$/);
  });

  it("is null when the post has nothing but headings", () => {
    expect(jobTitle("\nJob description:\n")).toBeNull();
  });
});

describe("extractBullets", () => {
  it("returns the résumé's achievement bullets", () => {
    const bullets = extractBullets(SAMPLE_RESUME);
    expect(bullets).toHaveLength(8);
    expect(bullets[0]).toBe("Built a student dashboard in React and TypeScript used by 12,000 learners each week");
  });

  it("falls back to long sentences, skipping contact details, when there are no bullet markers", () => {
    const text =
      "Jane Doe · jane@example.com · +44 20 7946 0958\nI led a team of four engineers that rebuilt the checkout flow in Vue.";
    expect(extractBullets(text)).toEqual(["I led a team of four engineers that rebuilt the checkout flow in Vue."]);
  });
});
