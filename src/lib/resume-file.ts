import { readDocxText } from "./docx";
import { readPdfText } from "./pdf";

const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const MAX_FILE_BYTES = 5 * 1024 * 1024;

/** For the file picker. Phones go by the MIME types, computers mostly by the extensions. */
export const RESUME_FILE_TYPES = `.pdf,.docx,.txt,application/pdf,${DOCX_TYPE},text/plain`;

/** Read a résumé file entirely in the browser. The file is never uploaded. Error messages are written for the user. */
export async function readResumeFile(file: File): Promise<string> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("That file is over 5 MB. Save a smaller copy, or paste the text instead.");
  }

  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf") || file.type === "application/pdf") return readPdfText(file);
  if (name.endsWith(".docx") || file.type === DOCX_TYPE) return readDocxText(file);
  if (name.endsWith(".txt") || file.type === "text/plain") return file.text();

  if (name.endsWith(".doc")) {
    throw new Error("That's the older Word format (.doc). Save it as .docx or PDF, or paste the text instead.");
  }
  // Drag and drop ignores the file picker's list of types, so any file can get here.
  throw new Error("Only PDF, Word (.docx) and .txt files can be read. Save your résumé as one of those, or paste the text instead.");
}
