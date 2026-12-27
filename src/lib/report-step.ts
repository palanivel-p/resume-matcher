/**
 * The report is a step of its own in the browser's history, so that Back goes from there to the form and not to
 * another site. Each step is marked with the time this page was opened, because a reload loses the report.
 */

type Mark = number | "tried" | undefined;

const markOf = (state: unknown) => (state as { report?: Mark } | null)?.report;

/** True for a step whose report is still there. */
export const isReportStep = (state: unknown) => markOf(state) === performance.timeOrigin;

/** Call this when a report opens. */
export function enterReportStep(): void {
  const step = { report: performance.timeOrigin };
  if (markOf(window.history.state) === undefined) window.history.pushState(step, "");
  else window.history.replaceState(step, "");
}

/** Call this when the report is thrown away. */
export function leaveReportStep(): void {
  if (markOf(window.history.state) !== undefined) window.history.replaceState(null, "");
}

const START_PAGE = "start-page";

/**
 * For links to the start page. A report has the same address, so following such a link alone would change
 * nothing. The report keeps its step, so Back returns to it.
 */
export function goToStartPage(): void {
  if (isReportStep(window.history.state)) window.history.pushState(null, "");
  window.dispatchEvent(new Event(START_PAGE));
}

/**
 * Calls `show` when Back, Forward or a link to the start page leads to the report (true) or to the form (false).
 * Returns a function that ends this.
 */
export function watchSteps(show: (report: boolean) => void): () => void {
  const follow = (event: PopStateEvent) => show(isReportStep(event.state));
  const start = () => show(false);
  window.addEventListener("popstate", follow);
  window.addEventListener(START_PAGE, start);
  return () => {
    window.removeEventListener("popstate", follow);
    window.removeEventListener(START_PAGE, start);
  };
}

/**
 * Was a report open before the page was reloaded? Phones do that by themselves with tabs in the background.
 * It says so only once: if making the report again crashes the page, it mustn't start over and over.
 */
export function takeLostReport(): boolean {
  const mark = markOf(window.history.state);
  if (typeof mark !== "number" || mark === performance.timeOrigin) return false;
  window.history.replaceState({ report: "tried" }, "");
  return true;
}
