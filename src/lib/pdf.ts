import { textItemsToString } from "./pdf-text";

export const MAX_PDF_BYTES = 5 * 1024 * 1024;

/**
 * Read the text of a PDF entirely in the browser. The file is never uploaded.
 * pdf.js is loaded on demand so it only costs bandwidth when someone picks a PDF.
 * Its worker is copied into /public by `scripts/copy-pdf-worker.mjs` on install.
 */
export async function readPdfText(file: File): Promise<string> {
  if (file.size > MAX_PDF_BYTES) {
    throw new Error("That PDF is over 5 MB. Export a smaller copy, or paste the text instead.");
  }

  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  try {
    const doc = await loadingTask.promise;
    const pages: string[] = [];
    for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber++) {
      const page = await doc.getPage(pageNumber);
      const content = await page.getTextContent();
      pages.push(textItemsToString(content.items));
    }
    const text = pages.join("\n\n").trim();
    if (!text) {
      throw new Error("This PDF has no selectable text (it may be a scanned image). Paste the text instead.");
    }
    return text;
  } finally {
    await loadingTask.destroy(); // in pdf.js v6 the loading task owns cleanup
  }
}
