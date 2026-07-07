import pdfParse from "pdf-parse";

/** Extract plain text from an uploaded PDF resume buffer. */
export async function extractTextFromPDF(buffer) {
  const data = await pdfParse(buffer);
  const text = (data.text || "").trim();
  if (!text) {
    const err = new Error("Could not extract any text from that PDF. Try a text-based (not scanned) resume.");
    err.status = 400;
    throw err;
  }
  return text;
}
