# Corgi Growth Labs 🐕

Four free PLG tools for startup insurance, built as a concept for [Corgi Insurance](https://corgi.insure) by [Rohit Dayani](https://rohitday.com). **Not affiliated with Corgi Insurance. No data is stored.**

| Tool | Route | What it does |
| --- | --- | --- |
| Policy Decoder | `/policy-decoder` | Upload a policy PDF → graded scorecard, benchmark chart vs stage norms, red flags pinned to the policy's own language, broker email draft |
| Contract Insurance Parser | `/contract-parser` | Paste an MSA → extracted requirements with verbatim quotes, compliance checklist, pushback email draft |
| Coverage Gap Check | `/compliance-check` | Cross-checks your decoded policy against the parsed contract — requirement-by-requirement verdicts with dollar shortfalls computed in code |
| AI Liability Scanner | `/ai-liability-scan` | Describe your AI product → risk score, concrete exposure scenarios, E&O carve-out warning |
| Insurance Stack | `/stack` | Upload multiple policy PDFs → one merged coverage map with the holes highlighted |
| Insured Badge | `/badge` | Generate a shareable verification page, embed snippet, and SVG badge (no LLM) |

## Setup

```bash
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env.local
npm i
npm run dev
```

That is the whole setup. Every tool has a "try a sample" button, so you can demo without uploading anything.

## Deploy on Vercel

Push to a repo, import into Vercel, add the `ANTHROPIC_API_KEY` environment variable. Zero other config.

## How it works

- Next.js 14 (App Router) + Tailwind.
- One API route, `/api/analyze`, makes all LLM calls server-side with `claude-sonnet-4-6`. The API key never reaches the client.
- Analyses **stream**: the route streams raw model output, the client repairs partial JSON on each chunk and renders sections as they arrive, with a live pipeline showing real progress (derived from which fields have landed, not a timer).
- Evidence grounding: red flags and contract requirements carry verbatim quotes that the UI locates and highlights in the source document.
- Deterministic layer: benchmark norms and premium ranges are curated data (`lib/benchmarks.ts`), and Gap Check dollar shortfalls are computed in code — never LLM arithmetic. See `/methodology`.
- PDFs are parsed **in the browser** with pdf.js — only extracted text is sent to the server.
- Strict JSON output with one automatic retry on malformed responses (streaming falls back to the retrying path).
- No database, no auth, nothing persisted server-side. Tool results live in the visitor's localStorage so Decoder + Parser can hand off to Gap Check.
- Print-styled reports: "Download report (PDF)" uses a print stylesheet — broker-ready output with the chrome stripped.
