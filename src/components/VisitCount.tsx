"use client";

import { Analytics } from "@vercel/analytics/next";
import { withoutQuery } from "@/lib/visits";

/** Counts visits without cookies. */
export function VisitCount() {
  return <Analytics beforeSend={(event) => ({ ...event, url: withoutQuery(event.url) })} />;
}
