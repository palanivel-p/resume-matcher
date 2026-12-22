import { describe, expect, it } from "vitest";
import { textItemsToString } from "./pdf-text";

describe("textItemsToString", () => {
  it("rebuilds lines from pdf.js text items and skips marked-content items", () => {
    const items = [
      { str: "Jordan Lee", hasEOL: true },
      { type: "beginMarkedContent" },
      { str: "• Built a", hasEOL: false },
      { str: " dashboard", hasEOL: true },
      null,
    ];
    expect(textItemsToString(items)).toBe("Jordan Lee\n• Built a dashboard\n");
  });
});
