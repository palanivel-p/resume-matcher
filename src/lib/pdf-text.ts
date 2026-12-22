/** The parts of a pdf.js text item we use. Marked-content items have no `str` and are skipped. */
interface TextItemLike {
  str?: unknown;
  hasEOL?: unknown;
}

/** Join pdf.js text items back into lines, using the end-of-line flag pdf.js sets on each item. */
export function textItemsToString(items: ReadonlyArray<unknown>): string {
  let text = "";
  for (const item of items) {
    if (typeof item !== "object" || item === null) continue;
    const { str, hasEOL } = item as TextItemLike;
    if (typeof str !== "string") continue;
    text += str;
    if (hasEOL === true) text += "\n";
  }
  return text;
}
