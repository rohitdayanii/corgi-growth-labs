// Strict extraction: fences stripped, first {...last}. Throws on failure.
export function parseStrict<T>(text: string): T {
  const cleaned = text.replace(/```(?:json)?/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("no JSON object found");
  return JSON.parse(cleaned.slice(start, end + 1)) as T;
}

// Lenient parse of an INCOMPLETE JSON stream: closes open strings, arrays and
// objects so partially streamed output can be rendered progressively.
// Returns null until enough structure exists to parse.
export function parsePartial<T>(raw: string): T | null {
  let s = raw.replace(/```(?:json)?/g, "");
  const start = s.indexOf("{");
  if (start === -1) return null;
  s = s.slice(start);

  const closers: string[] = [];
  let inStr = false;
  let esc = false;
  for (const ch of s) {
    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') inStr = false;
    } else if (ch === '"') inStr = true;
    else if (ch === "{") closers.push("}");
    else if (ch === "[") closers.push("]");
    else if (ch === "}" || ch === "]") closers.pop();
  }

  let fixed = s;
  if (esc) fixed = fixed.slice(0, -1); // drop dangling backslash
  if (inStr) fixed += '"';
  fixed = fixed.replace(/[,\s]*$/, "");
  if (/[:]$/.test(fixed)) fixed += "null";
  fixed += closers.reverse().join("");

  try {
    return JSON.parse(fixed) as T;
  } catch {
    return null;
  }
}
