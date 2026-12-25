import { strToU8, zipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { docxXmlToText, readDocxText } from "./docx";
import { extractBullets } from "./text";

const run = (text: string) => `<w:r><w:t xml:space="preserve">${text}</w:t></w:r>`;
const paragraph = (content: string, properties = "") => `<w:p w:rsidR="00A1"><w:pPr>${properties}</w:pPr>${content}</w:p>`;
const inList = (id: number) => `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${id}"/></w:numPr>`;
const styled = (id: string) => `<w:pStyle w:val="${id}"/>`;

describe("docxXmlToText", () => {
  it("puts each paragraph on its own line and keeps blank ones", () => {
    const xml = paragraph(run("Jordan ") + run("Lee")) + "<w:p/>" + paragraph(run("R&amp;D &#8211; &quot;Lab&quot;"));
    expect(docxXmlToText(xml)).toBe('Jordan Lee\n\nR&D – "Lab"');
  });

  it("marks list items, so they can be picked for rewriting", () => {
    const items = ["Built a student dashboard in React", "Wrote unit tests with Jest daily", "Cut page load time by 40%"];
    const text = docxXmlToText(paragraph(run("EXPERIENCE")) + items.map((item) => paragraph(run(item), inList(3))).join(""));
    expect(text.split("\n")).toEqual(["EXPERIENCE", ...items.map((item) => `• ${item}`)]);
    expect(extractBullets(text)).toEqual(items);
  });

  it("finds bullets that come from a style, but not headings with list icons", () => {
    const styles =
      `<w:style w:type="paragraph" w:styleId="Achievement"><w:basedOn w:val="Bullets"/></w:style>` +
      `<w:style w:type="paragraph" w:styleId="Bullets"><w:pPr><w:numPr><w:numId w:val="2"/></w:numPr></w:pPr></w:style>` +
      `<w:style w:type="paragraph" w:styleId="Heading1"><w:pPr><w:numPr><w:numId w:val="5"/></w:numPr><w:outlineLvl w:val="0"/></w:pPr></w:style>`;
    const xml = paragraph(run("Skills"), styled("Heading1")) + paragraph(run("Led a team"), styled("Achievement"));
    expect(docxXmlToText(xml, styles)).toBe("Skills\n• Led a team");
    expect(docxXmlToText(paragraph(run("Not a list"), styled("Bullets") + inList(0)), styles)).toBe("Not a list");
  });

  it("doesn't add a second bullet to one that was typed", () => {
    expect(docxXmlToText(paragraph(run("• Led a team"), inList(1)))).toBe("• Led a team");
  });

  it("keeps tabs, line breaks and special hyphens, but not tab stops", () => {
    const tabStop = `<w:tabs><w:tab w:val="right" w:pos="9360"/></w:tabs>`;
    const xml = paragraph(`${run("Developer")}<w:r><w:tab/></w:r>${run("2023")}<w:r><w:br/></w:r>${run("Full")}<w:r><w:noBreakHyphen/></w:r>${run("time")}`, tabStop);
    expect(docxXmlToText(xml)).toBe("Developer\t2023\nFull-time");
  });

  it("reads text boxes once and leaves out deleted and moved text", () => {
    const box = (tag: string) => `<${tag}><w:txbxContent>${paragraph(run("Contact"))}</w:txbxContent></${tag}>`;
    const xml =
      paragraph(`${run("Jordan Lee")}<mc:AlternateContent>${box("mc:Choice")}${box("mc:Fallback")}</mc:AlternateContent>`) +
      paragraph(`<w:del><w:r><w:delText>old</w:delText></w:r></w:del><w:moveFrom w:id="1">${run("moved")}</w:moveFrom>${run("new")}`);
    expect(docxXmlToText(xml).split("\n").filter(Boolean)).toEqual(["Jordan Lee", "Contact", "new"]);
  });
});

describe("readDocxText", () => {
  const wordFile = (files: Record<string, string>) =>
    new Blob([new Uint8Array(zipSync(Object.fromEntries(Object.entries(files).map(([name, xml]) => [name, strToU8(xml)]))))]);

  it("unzips the document and its styles", async () => {
    const file = wordFile({
      "word/document.xml": paragraph(run("Résumé"), styled("Bullets")),
      "word/styles.xml": `<w:style w:type="paragraph" w:styleId="Bullets"><w:pPr>${inList(1)}</w:pPr></w:style>`,
      "word/media/photo.png": "not needed",
    });
    expect(await readDocxText(file)).toBe("• Résumé");
  });

  it("explains files it can't read", async () => {
    await expect(readDocxText(new Blob(["not a zip"]))).rejects.toThrow("damaged or password-protected");
    await expect(readDocxText(wordFile({ "xl/workbook.xml": "<x/>" }))).rejects.toThrow("damaged or password-protected");
    await expect(readDocxText(wordFile({ "word/document.xml": "<w:p/>" }))).rejects.toThrow("no text");
  });
});
