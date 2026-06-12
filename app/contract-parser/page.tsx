"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Explain } from "@/components/Explain";
import { Pipeline } from "@/components/Pipeline";
import { SourceViewer } from "@/components/SourceViewer";
import {
  BackLink,
  Card,
  CorgiCTA,
  EmailCard,
  ErrorNote,
  PageHeader,
  PrimaryButton,
  SampleButton,
} from "@/components/ui";
import { analyzeStream } from "@/lib/analyze";
import { extractPdfText } from "@/lib/extract-pdf";
import { SAMPLE_CONTRACT } from "@/lib/samples";
import { saveContract } from "@/lib/storage";
import type { ContractResult } from "@/lib/types";

export default function ContractParser() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "extracting" | "analyzing">("idle");
  const [error, setError] = useState("");
  const [p, setP] = useState<Partial<ContractResult> | null>(null);
  const [final, setFinal] = useState(false);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [activeQuote, setActiveQuote] = useState("");
  const [sourceText, setSourceText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function run(input: string) {
    setStatus("analyzing");
    setError("");
    setP(null);
    setFinal(false);
    setChecked(new Set());
    setActiveQuote("");
    setSourceText(input);
    try {
      const result = await analyzeStream<ContractResult>("contract", input, setP);
      setP(result);
      setFinal(true);
      if (result.requirements.length > 0) saveContract({ result, sourceText: input });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed.");
    } finally {
      setStatus("idle");
    }
  }

  async function onFile(file: File) {
    setStatus("extracting");
    setError("");
    try {
      const extracted = await extractPdfText(file);
      setText(extracted);
      await run(extracted);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read that PDF.");
      setStatus("idle");
    }
  }

  const busy = status !== "idle";
  const stages = [
    { label: "Scanning for insurance clauses", done: !!p },
    { label: "Extracting requirements with exact quotes", done: p?.missingCommon !== undefined },
    { label: "Spotting demands startups rarely have", done: p?.checklist !== undefined },
    { label: "Building your compliance checklist", done: p?.negotiationEmail !== undefined },
    { label: "Drafting your pushback email", done: !!p?.negotiationEmail?.body },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <BackLink />
      <PageHeader
        emoji="🔍"
        title="Contract Insurance Parser"
        subtitle="Paste the contract your customer sent. We pull out what insurance they want, give you a checklist, and write the pushback email."
      />

      <Card className="print-hide">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste the contract text here — the whole MSA is fine, we will find the insurance section…"
          rows={8}
          className="w-full resize-y rounded-xl border border-gray-200 p-4 text-sm focus:border-corgi-500 focus:outline-none"
        />
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
            e.target.value = "";
          }}
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <PrimaryButton onClick={() => run(text)} disabled={busy || text.trim().length < 20}>
            {status === "analyzing" ? "Parsing…" : "Parse requirements"}
          </PrimaryButton>
          <SampleButton
            onClick={() => {
              setText(SAMPLE_CONTRACT);
              run(SAMPLE_CONTRACT);
            }}
            label="Try a sample MSA"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="text-sm font-medium text-gray-500 hover:text-ink disabled:opacity-40"
          >
            {status === "extracting" ? "Reading PDF…" : "or upload a PDF"}
          </button>
        </div>
      </Card>

      <div className="mt-8 space-y-6">
        {status === "analyzing" && (
          <div className="print-hide">
            <Pipeline stages={stages} finished={false} />
          </div>
        )}
        {error && <ErrorNote message={error} />}

        {final && p?.requirements?.length === 0 && (
          <Card className="text-center">
            <p className="text-2xl">🎉</p>
            <h2 className="mt-2 text-lg font-bold">No insurance clause found</h2>
            <p className="mt-1 text-gray-600">
              We could not find any insurance requirements in this contract. Either it genuinely
              has none, or they live in a separate exhibit — check for an attachment named
              something like &quot;Exhibit C: Insurance&quot;.
            </p>
          </Card>
        )}

        {!!p?.requirements?.length && (
          <>
            <Card>
              <h2 className="mb-4 text-lg font-bold">What they are asking for</h2>
              <div className="space-y-4">
                {p.requirements
                  .filter((r) => r?.coverageType)
                  .map((r, i) => (
                    <div key={i} className="rounded-xl border border-gray-100 p-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-bold">
                          <Explain>{r.coverageType}</Explain>
                        </p>
                        <p className="font-semibold text-corgi-600">{r.requiredLimit}</p>
                      </div>
                      {r.exactQuoteFromContract && (
                        <blockquote className="mt-2 border-l-2 border-corgi-500 pl-3 text-sm italic text-gray-500">
                          &ldquo;{r.exactQuoteFromContract}&rdquo;{" "}
                          <button
                            type="button"
                            onClick={() => setActiveQuote(r.exactQuoteFromContract)}
                            className="print-hide not-italic font-semibold text-corgi-600 hover:underline"
                          >
                            view in contract ↗
                          </button>
                        </blockquote>
                      )}
                    </div>
                  ))}
              </div>
            </Card>

            {activeQuote && sourceText && (
              <div className="print-hide">
                <SourceViewer
                  text={sourceText}
                  activeQuote={activeQuote}
                  title="The contract"
                  onClose={() => setActiveQuote("")}
                />
              </div>
            )}

            {!!p.missingCommon?.length && (
              <Card>
                <h2 className="mb-3 text-lg font-bold">⚠️ Demands most startups do not have yet</h2>
                <ul className="space-y-2 text-sm text-gray-700">
                  {p.missingCommon.map((m, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-orange-500">•</span>{" "}
                      <span>
                        <Explain>{m}</Explain>
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {p.deadline_or_conditions && (
              <Card>
                <h2 className="mb-2 text-lg font-bold">⏱ Deadlines and conditions</h2>
                <p className="text-sm text-gray-700">
                  <Explain>{p.deadline_or_conditions}</Explain>
                </p>
              </Card>
            )}

            {!!p.checklist?.length && (
              <Card>
                <h2 className="mb-4 text-lg font-bold">Your compliance checklist</h2>
                <ul className="space-y-3">
                  {p.checklist.map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        id={`check-${i}`}
                        checked={checked.has(i)}
                        onChange={() =>
                          setChecked((prev) => {
                            const next = new Set(prev);
                            if (next.has(i)) next.delete(i);
                            else next.add(i);
                            return next;
                          })
                        }
                        className="mt-1 h-4 w-4 accent-corgi-500"
                      />
                      <label
                        htmlFor={`check-${i}`}
                        className={`text-sm ${checked.has(i) ? "text-gray-400 line-through" : "text-gray-700"}`}
                      >
                        <Explain>{item}</Explain>
                      </label>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {final && p.negotiationEmail?.subject && (
              <EmailCard title="✉️ The pushback email, drafted" email={p.negotiationEmail} />
            )}

            {final && (
              <>
                <div className="print-hide rounded-2xl border border-corgi-100 bg-corgi-50 p-5 text-sm">
                  <p className="font-bold text-corgi-700">Does your current policy satisfy this?</p>
                  <p className="mt-1 text-gray-700">
                    Decode your policy with the{" "}
                    <Link href="/policy-decoder" className="font-semibold underline">
                      Policy Decoder
                    </Link>
                    , then open the{" "}
                    <Link href="/compliance-check" className="font-semibold underline">
                      Coverage Gap Check
                    </Link>{" "}
                    for a requirement-by-requirement verdict with dollar shortfalls.
                  </p>
                </div>
                <CorgiCTA text="Get same-day COI for these exact requirements → corgi.insure" />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
