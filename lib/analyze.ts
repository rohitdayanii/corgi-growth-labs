import { parsePartial, parseStrict } from "./partial-json";

export type ToolName = "policy" | "contract" | "ai-scan" | "crosswalk" | "stack";

export async function analyze<T>(tool: ToolName, input: string): Promise<T> {
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tool, input }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.result) {
    throw new Error(body?.error || "Something went wrong. Give it another try.");
  }
  return body.result as T;
}

// Streams the analysis and calls onPartial with progressively richer objects
// as JSON arrives. Falls back to the non-streaming path (which has a
// server-side malformed-JSON retry) if the stream fails or ends malformed.
export async function analyzeStream<T>(
  tool: ToolName,
  input: string,
  onPartial: (partial: T) => void
): Promise<T> {
  let acc = "";
  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tool, input, stream: true }),
    });
    if (!res.ok || !res.body) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error || "stream unavailable");
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      acc += decoder.decode(value, { stream: true });
      const partial = parsePartial<T>(acc);
      if (partial) onPartial(partial);
    }
    return parseStrict<T>(acc);
  } catch (err) {
    // Surface configuration errors directly instead of retrying.
    if (err instanceof Error && err.message.includes("ANTHROPIC_API_KEY")) throw err;
    return analyze<T>(tool, input);
  }
}
