import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

const MODEL = "claude-sonnet-4-6";
const MAX_INPUT_CHARS = 60_000;

// Field order in each schema is deliberate: it is the order sections stream
// into the UI (summaries first, grades/scores last).
//
// AUDIENCE rule prepended to every prompt: outputs are read by a non-lawyer
// founder in their 20s, so the model must write short and plain.
const AUDIENCE = `Your reader is a startup founder in their 20s who is NOT a lawyer and has never read an insurance policy. Write like you are texting a smart friend: plain words, short sentences, zero jargon-dumping. Every string must be BRIEF — summaries and notes max 2 short sentences, "why it matters" max 1 sentence. Never pad. If you must use an insurance term, that is fine (the UI explains terms automatically) but prefer the everyday word.\n\n`;

const SYSTEM_PROMPTS: Record<string, string> = {
  policy: `${AUDIENCE}You are an expert startup insurance analyst. Analyze this policy text for a venture-backed startup. Cite the policy's own language, flag missing AI liability coverage explicitly (most carriers now carve AI errors out of E&O), benchmark D&O limits against round stage norms (seed ~$1M, Series A $2-3M+). The input includes the founder's stage — benchmark against that stage. Output ONLY valid JSON with fields in EXACTLY this order:
{
  "plainEnglishSummary": string,
  "coverages": [{ "type": string, "limit": string, "limitUSD": number or null (numeric per-claim/aggregate limit in USD), "verdict": "ok" | "low" | "missing" }],
  "gaps": [{ "title": string, "why_it_matters": string, "severity": "high" | "medium" | "low" }],
  "redFlags": [{ "plain": string (the exclusion in plain English), "quote": string (the supporting passage copied VERBATIM, character-for-character, from the policy text so it can be found by exact string search) }],
  "stageBenchmark": string,
  "brokerEmail": { "subject": string, "body": string (a short, direct email the founder can send their broker asking to fix the specific gaps found — reference actual limits and exclusions, sign off as "[Your name]") },
  "overallGrade": "A" | "B" | "C" | "D" | "F"
}`,
  contract: `${AUDIENCE}You are an expert startup insurance analyst. Extract the insurance requirements clause(s) from this contract text. If the contract contains NO insurance requirements, return all fields empty. Output ONLY valid JSON with fields in EXACTLY this order:
{
  "requirements": [{ "coverageType": string, "requiredLimit": string, "requiredUSD": number or null (numeric required limit in USD), "exactQuoteFromContract": string (copied VERBATIM from the contract) }],
  "missingCommon": [string (things this contract demands that startups rarely have in place)],
  "deadline_or_conditions": string,
  "checklist": [string (ordered todos to become compliant, plain founder-friendly English)],
  "negotiationEmail": { "subject": string, "body": string (a polite but firm email pushing back on any above-market demands with specific counter-asks; if the demands are reasonable for the deal, write a confirmation email asking for COI delivery details instead; sign off as "[Your name]") }
}`,
  "ai-scan": `${AUDIENCE}You are an expert in AI liability and startup insurance. Assess this AI product's liability exposure. Be concrete: every exposure must include one realistic incident scenario a founder would recognize, told in 1-2 short sentences. Note that traditional carriers carve AI errors out of E&O policies. Output ONLY valid JSON with fields in EXACTLY this order:
{
  "exposures": [{ "name": string, "scenario": string, "severity": "high" | "medium" | "low" }],
  "whyEOWontCover": string,
  "recommendedCoverage": string,
  "riskScore": number (0-100)
}`,
  crosswalk: `${AUDIENCE}You are an expert startup insurance analyst. You receive JSON with two objects: "policy" (an analysis of the startup's current insurance policy) and "contract" (insurance requirements extracted from a customer contract). For EVERY contract requirement, determine whether the policy satisfies it.
Status rules: "met" = coverage exists with limit at or above the requirement and no conflicting exclusion; "short" = coverage exists but the limit or terms fall below the requirement; "missing" = the policy has no such coverage; "unclear" = cannot be determined from the data.
Pay special attention to CONFLICTS between contract demands and policy exclusions — e.g. the contract requires coverage for AI functionality but the policy excludes AI-generated output. List every such conflict.
Output ONLY valid JSON with fields in EXACTLY this order:
{
  "rows": [{ "requirement": string, "requiredLimit": string, "requiredUSD": number or null, "yourCoverage": string (matching coverage name or "None"), "yourLimit": string, "yourUSD": number or null, "status": "met" | "short" | "missing" | "unclear", "note": string (one plain-English sentence) }],
  "conflicts": [string],
  "bottomLine": string (max 2 short sentences: can they sign this contract today, yes or no, and the single fastest fix)
}`,
  stack: `${AUDIENCE}You are an expert startup insurance analyst. Extract the coverage schedule from this SINGLE insurance policy document. Categorize each coverage. Detect whether the policy excludes or carves out AI-generated output / AI errors. Output ONLY valid JSON:
{
  "policyName": string (short, e.g. "Tech E&O + Cyber"),
  "carrier": string,
  "coverages": [{ "type": string, "category": "D&O" | "E&O" | "Cyber" | "GL" | "EPL" | "AI Liability" | "Other", "limit": string, "limitUSD": number or null }],
  "aiCarveOut": boolean,
  "keyExclusions": [string (top 3 max, plain English)]
}`,
};

function extractJson(text: string): unknown {
  const cleaned = text.replace(/```(?:json)?/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("no JSON object found");
  return JSON.parse(cleaned.slice(start, end + 1));
}

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "Server is missing ANTHROPIC_API_KEY. Add it to your environment and redeploy." },
      { status: 500 }
    );
  }

  let tool: string, input: string, stream: boolean;
  try {
    const body = await req.json();
    tool = body.tool;
    input = body.input;
    stream = body.stream === true;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const system = SYSTEM_PROMPTS[tool];
  if (!system || typeof input !== "string" || input.trim().length < 20) {
    return NextResponse.json(
      { error: "Please provide more text to analyze (at least a paragraph)." },
      { status: 400 }
    );
  }

  const anthropic = new Anthropic();
  const userContent = input.slice(0, MAX_INPUT_CHARS);
  const params = {
    model: MODEL,
    max_tokens: 4096,
    system,
    messages: [{ role: "user" as const, content: userContent }],
  };

  if (stream) {
    // Raw text stream; the client renders progressively and falls back to the
    // non-streaming path (below) if the final payload is malformed.
    const msgStream = anthropic.messages.stream(params);
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of msgStream) {
            if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }
          controller.close();
        } catch (err) {
          console.error("stream error:", err);
          controller.error(err);
        }
      },
    });
    return new Response(readable, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  try {
    const first = await anthropic.messages.create(params);
    const firstText = first.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("");

    try {
      return NextResponse.json({ result: extractJson(firstText) });
    } catch {
      // One retry: ask the model to fix its own malformed output.
      const retry = await anthropic.messages.create({
        ...params,
        messages: [
          { role: "user", content: userContent },
          { role: "assistant", content: firstText },
          {
            role: "user",
            content:
              "Your previous response was not valid JSON. Respond again with ONLY the valid JSON object matching the schema — no markdown, no commentary.",
          },
        ],
      });
      const retryText = retry.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("");
      return NextResponse.json({ result: extractJson(retryText) });
    }
  } catch (err) {
    console.error("analyze error:", err);
    return NextResponse.json(
      { error: "Analysis failed. Give it another try in a moment." },
      { status: 502 }
    );
  }
}
