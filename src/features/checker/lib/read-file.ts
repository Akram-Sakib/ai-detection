const MAX_BYTES = 5 * 1024 * 1024;

export const ACCEPTED_FILES = ".txt,.md,.docx";

/** Windows apps still save plain text as UTF-16 or Windows-1252. */
function decode(data: ArrayBuffer): string {
  const [first, second] = new Uint8Array(data);
  if (first === 0xff && second === 0xfe) {
    return new TextDecoder("utf-16le").decode(data);
  }
  if (first === 0xfe && second === 0xff) {
    return new TextDecoder("utf-16be").decode(data);
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(data);
  } catch {
    return new TextDecoder("windows-1252").decode(data);
  }
}

/** Reads the text of a dropped or picked file. Throws a message for the user. */
export async function readTextFile(file: File): Promise<string> {
  if (file.size > MAX_BYTES) throw new Error("That file is over 5 MB.");
  const name = file.name.toLowerCase();

  if (name.endsWith(".docx")) {
    const { default: mammoth } = await import("mammoth");
    const arrayBuffer = await file.arrayBuffer();
    const { value } = await mammoth
      .extractRawText({ arrayBuffer })
      .catch(() => {
        throw new Error("That Word file couldn't be read.");
      });
    return value.replace(/\n{3,}/g, "\n\n").trim();
  }
  if (name.endsWith(".txt") || name.endsWith(".md")) {
    return decode(await file.arrayBuffer())
      .replace(/\r\n?/g, "\n")
      .trim();
  }
  throw new Error("Use a .txt, .md or .docx file, or paste the text.");
}
