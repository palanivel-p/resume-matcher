import { strToU8, zipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { readResumeFile } from "./resume-file";

describe("readResumeFile", () => {
  it("reads text files and Word files, going by the extension when the type is missing", async () => {
    expect(await readResumeFile(new File(["Jordan Lee"], "cv.TXT"))).toBe("Jordan Lee");

    const docx = zipSync({ "word/document.xml": strToU8("<w:p><w:r><w:t>Jordan Lee</w:t></w:r></w:p>") });
    expect(await readResumeFile(new File([new Uint8Array(docx)], "cv.docx"))).toBe("Jordan Lee");
  });

  it("says what to do with files it can't read", async () => {
    await expect(readResumeFile(new File(["x"], "cv.doc"))).rejects.toThrow("older Word format");
    await expect(readResumeFile(new File(["x"], "photo.png", { type: "image/png" }))).rejects.toThrow("Only PDF, Word (.docx) and .txt");
    await expect(readResumeFile(new File([new Uint8Array(5 * 1024 * 1024 + 1)], "cv.pdf"))).rejects.toThrow("over 5 MB");
  });
});
