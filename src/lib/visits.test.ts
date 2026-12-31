import { afterEach, describe, expect, it, vi } from "vitest";
import { countStep, withoutQuery } from "./visits";

afterEach(() => vi.unstubAllGlobals());

describe("countStep", () => {
  it("sends only the name of the step", () => {
    const va = vi.fn();
    vi.stubGlobal("window", { va });
    countStep("report");
    expect(va.mock.calls).toEqual([["pageview", { route: "/report", path: "/report" }]]);
  });

  it("does nothing where visits aren't counted", () => {
    vi.stubGlobal("window", {});
    expect(() => countStep("rewrite")).not.toThrow();
  });
});

describe("withoutQuery", () => {
  it("drops everything after the path", () => {
    expect(withoutQuery("https://example.com/?name=Jo#questions")).toBe("https://example.com/");
    expect(withoutQuery("https://example.com/#a?b")).toBe("https://example.com/");
    expect(withoutQuery("https://example.com/report")).toBe("https://example.com/report");
  });
});
