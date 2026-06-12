// Client-side PDF text extraction with pdf.js. The file never leaves the browser;
// only extracted text is sent to the API.
export async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
  const data = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data }).promise;
  let text = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    text +=
      content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ") + "\n";
  }
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error(
      "Could not find any text in that PDF. If it is a scanned image, try pasting the text instead."
    );
  }
  return trimmed;
}
