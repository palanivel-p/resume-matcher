import { unzipSync } from "fflate";
import { BULLET_RE } from "./text";

// A .docx file is a zip. These two files inside it hold the text and the list styles.
const DOCUMENT_XML = /^word\/document\d*\.xml$/;
const STYLES_XML = /^word\/styles\d*\.xml$/;

/**
 * Read the text of a Word file (.docx) entirely in the browser. The file is never uploaded.
 * Unlike pdf.js, the unzip code comes with the page: it's only 10 KB, and fetching it once a
 * file was picked could take 20 seconds when the connection had gone quiet.
 */
export async function readDocxText(file: Blob): Promise<string> {
  let files: Record<string, Uint8Array> = {};
  try {
    files = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: ({ name }) => DOCUMENT_XML.test(name) || STYLES_XML.test(name),
    });
  } catch {
    // Not a readable zip: the file is damaged, or encrypted because it has a password.
  }
  const read = (path: RegExp) => {
    const name = Object.keys(files).find((n) => path.test(n));
    return name ? new TextDecoder().decode(files[name]) : "";
  };

  const documentXml = read(DOCUMENT_XML);
  if (!documentXml) {
    throw new Error("That Word file couldn't be opened. It may be damaged or password-protected. Paste the text instead.");
  }
  const text = docxXmlToText(documentXml, read(STYLES_XML));
  if (!text) {
    throw new Error("That Word file has no text that can be read. Paste the text instead.");
  }
  return text;
}

// Copies Word keeps next to the current content: fallbacks for old versions, and what tracked changes replaced.
const SUPERSEDED = /<(mc:Fallback|w:pPrChange|w:moveFrom)\b[\s\S]*?<\/\1>/g;
const PARAGRAPH_EDGE = /<\/w:p>|(?=<w:p[\s/>])/;
// Tabs that only define a tab stop have other attributes, so they don't match.
const RUN_CONTENT = /<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:(tab|br|cr|noBreakHyphen)(?:\s+w:(?:type|clear)="\w*")*\s*\/>/g;
const SPECIAL: Record<string, string> = { tab: "\t", br: "\n", cr: "\n", noBreakHyphen: "-" };

const STYLE_DEFINITION = /<w:style\s[^>]*?w:styleId="([^"]*)"[\s\S]*?<\/w:style>/g;
const valueOf = (xml: string, tag: string) => new RegExp(`<w:${tag}\\s+w:val="([^"]*)"`).exec(xml)?.[1];

/**
 * Turn Word's XML into plain text, one line per paragraph. List items get a "•", because
 * Word stores bullets as formatting and the rest of the app looks for the character.
 */
export function docxXmlToText(documentXml: string, stylesXml = ""): string {
  const styles = readStyleKinds(stylesXml);
  const lines: string[] = [];

  for (const piece of documentXml.replace(SUPERSEDED, "").split(PARAGRAPH_EDGE)) {
    const text = Array.from(piece.matchAll(RUN_CONTENT), ([, run, special]) => SPECIAL[special] ?? decodeEntities(run))
      .join("")
      .trim();
    // An empty paragraph is a blank line; markup between paragraphs is nothing.
    if (!text && !piece.startsWith("<w:p")) continue;

    // Formatting on the paragraph itself wins over its style; list number 0 means "not a list".
    // Some designs use list formatting to draw icons next to headings, so those don't count.
    const style = styles.get(valueOf(piece, "pStyle") ?? "");
    const listId = valueOf(piece, "numId");
    const isListItem = style !== "heading" && (listId ? listId !== "0" : style === "list");
    lines.push(text && isListItem && !BULLET_RE.test(text) ? `• ${text}` : text);
  }

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** Which paragraph styles are headings, and which add a bullet or number. A style also inherits from the one it's based on. */
function readStyleKinds(stylesXml: string): Map<string, "heading" | "list"> {
  const definitions = new Map(Array.from(stylesXml.matchAll(STYLE_DEFINITION), ([xml, id]) => [id, xml]));
  const kinds = new Map<string, "heading" | "list">();

  for (const id of definitions.keys()) {
    const chain: string[] = []; // the style, then the ones it builds on
    let xml = definitions.get(id);
    while (xml && !chain.includes(xml)) {
      chain.push(xml);
      xml = definitions.get(valueOf(xml, "basedOn") ?? "");
    }
    const listId = chain.map((definition) => valueOf(definition, "numId")).find(Boolean);
    if (chain.some((definition) => definition.includes("<w:outlineLvl"))) kinds.set(id, "heading");
    else if (listId && listId !== "0") kinds.set(id, "list");
  }
  return kinds;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decodeEntities(s: string): string {
  return s.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (entity, decimal, hex, name) => {
    if (name) return ENTITIES[name] ?? entity;
    return String.fromCodePoint(decimal ? parseInt(decimal, 10) : parseInt(hex, 16));
  });
}
