import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { enterReportStep, goToStartPage, isReportStep, leaveReportStep, takeLostReport, watchSteps } from "./report-step";

/** A browser's history: a list of steps, and the one that's open. */
function fakeHistory(steps: unknown[] = [null]) {
  let at = steps.length - 1;
  return {
    steps,
    get state() {
      return steps[at];
    },
    pushState(state: unknown) {
      steps.splice(++at, Infinity, state);
    },
    replaceState(state: unknown) {
      steps[at] = state;
    },
    back() {
      at--;
      window.dispatchEvent(Object.assign(new Event("popstate"), { state: steps[at] }));
    },
  };
}

let history: ReturnType<typeof fakeHistory>;
const open = (steps?: unknown[]) => {
  history = fakeHistory(steps);
  vi.stubGlobal("window", Object.assign(new EventTarget(), { history }));
};
/** The page opens again, with the steps it had. */
const reload = () => vi.stubGlobal("performance", { timeOrigin: performance.timeOrigin + 5000 });

beforeEach(() => {
  vi.stubGlobal("performance", { timeOrigin: 1000 });
  open();
});
afterEach(() => vi.unstubAllGlobals());

describe("the report's step in the history", () => {
  it("is added once, however often a report is made", () => {
    enterReportStep();
    enterReportStep();
    expect(history.steps).toHaveLength(2);
    expect(isReportStep(history.state)).toBe(true);
    history.back();
    expect(isReportStep(history.state)).toBe(false);
  });

  it("is no longer a report once that's thrown away", () => {
    enterReportStep();
    leaveReportStep();
    expect(isReportStep(history.state)).toBe(false);
    expect(takeLostReport()).toBe(false);
  });

  it("tells once after a reload that a report was open, and is used again for the new one", () => {
    enterReportStep();
    expect(takeLostReport()).toBe(false); // it isn't lost
    reload();
    expect(isReportStep(history.state)).toBe(false);
    expect(takeLostReport()).toBe(true);
    expect(takeLostReport()).toBe(false);
    enterReportStep();
    expect(history.steps).toHaveLength(2);
    expect(isReportStep(history.state)).toBe(true);
  });

  it("doesn't try again after a crash", () => {
    enterReportStep();
    reload();
    takeLostReport();
    reload();
    expect(takeLostReport()).toBe(false);
  });

  it("is left by a link to the start page, and Back returns to it", () => {
    const shown: string[] = [];
    const stop = watchSteps((report) => shown.push(report ? "report" : "form"));
    enterReportStep();
    goToStartPage();
    expect(isReportStep(history.state)).toBe(false);
    history.back();
    history.back();
    expect(shown).toEqual(["form", "report", "form"]);
    stop();
    goToStartPage();
    expect(shown).toHaveLength(3);
  });

  it("is the only one that a link to the start page adds a step after", () => {
    goToStartPage();
    expect(history.steps).toHaveLength(1);
  });

  it("isn't mistaken for what other code keeps in the history", () => {
    open([{ other: true }]);
    expect(isReportStep(history.state)).toBe(false);
    expect(takeLostReport()).toBe(false);
  });
});
