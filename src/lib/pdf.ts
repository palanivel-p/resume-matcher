import { textItemsToString } from "./pdf-text";

/** pdf.js with its worker running. Both are kept for the next file. */
async function startReader() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const worker = pdfjs.PDFWorker.create({});
  await worker.promise;
  return { pdfjs, worker };
}

let reader: ReturnType<typeof startReader> | null = null;

function getReader() {
  if (!reader) {
    reader = startReader();
    reader.catch(() => (reader = null)); // so the next file gets a new try
  }
  return reader;
}

/** Start loading pdf.js while the visitor is still choosing a file, so a PDF opens sooner. */
export function prepareForPdf(): void {
  getReader().catch(() => {}); // reading the file will report the problem
}

/**
 * Read the text of a PDF entirely in the browser. The file is never uploaded.
 * pdf.js is loaded on demand so it only costs bandwidth when someone uploads a file.
 * Its worker is copied into /public by `scripts/copy-pdf-worker.mjs` on install.
 */
export async function readPdfText(file: File): Promise<string> {
  const { pdfjs, worker } = await getReader();

  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), worker });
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
