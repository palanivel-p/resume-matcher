import { pageview } from "@vercel/analytics";

/**
 * Counts visits without cookies, with Vercel Web Analytics. The app has a single page, so the steps that
 * matter are counted as pages of their own. Only the name of the step is sent, never anything someone typed.
 */
export type Step = "report" | "example" | "rewrite";

/** Does nothing where visits aren't counted, for example on your own computer. */
export function countStep(step: Step): void {
  const path = `/${step}`;
  pageview({ route: path, path });
}

/** An address without what follows "?" or "#", which the count doesn't need. */
export const withoutQuery = (url: string) => url.replace(/[?#].*$/, "");
