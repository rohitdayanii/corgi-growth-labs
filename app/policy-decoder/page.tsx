"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { BenchmarkChart } from "@/components/BenchmarkChart";
import { Explain } from "@/components/Explain";
import { Pipeline } from "@/components/Pipeline";
import { SourceViewer } from "@/components/SourceViewer";
import {
  BackLink,
  Card,
  Chip,
  CorgiCTA,
  EmailCard,
  ErrorNote,
  PageHeader,
  PrimaryButton,
  PrintButton,
  SampleButton,
} from "@/components/ui";
import { analyzeStream } from "@/lib/analyze";
import { STAGES } from "@/lib/benchmarks";
import { extractPdfText } from "@/lib/extract-pdf";
import { SAMPLE_POLICY } from "@/lib/samples";
import { savePolicy } from "@/lib/storage";
import type { PolicyResult, Stage } from "@/lib/types";

const gradeColor = (g: string) =>
  g === "A" || g === "B" ? "text-green-600" : g === "C" ? "text-orange-500" : "text-red-600";

export default function PolicyDecoder() {
  const [stage, setStage] = useState<Stage>("Seed");
  const [status, setStatus] = useState<"idle" | "extracting" | "analyzing">("idle");
  const [error, setError] = useState("");
  const [p, setP] = useState<Partial<PolicyResult> | null>(null);
  const [final, setFinal] = useState(false);
  const [fileName, setFileName] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [activeQuote, setActiveQuote] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function run(text: string) {
    setStatus("analyzing");
    setError("");
    setP(null);
    setFinal(false);
    setActiveQuote("");
    setSourceText(text);
    try {
      const input = `FOUNDER CONTEXT: company stage = ${stage}\n\nPOLICY TEXT:\n${text}`;
      const result = await analyzeStream<PolicyResult>("policy", input, setP);
      setP(result);
      setFinal(true);
      savePolicy({ result, sourceText: text, stage });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed.");
    } finally {
      setStatus("idle");
    }
  }

  async function onFile(file: File) {
    setFileName(file.name);
    setStatus("extracting");
    setError("");
    setP(null);
    try {
      const text = await extractPdfText(file);
      await run(text);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read that PDF.");
      setStatus("idle");
    }
  }

  const busy = status !== "idle";
  const stages = [
    { label: "Reading policy", done: !!p },
    { label: "Summarizing in plain English", done: !!p?.coverages?.length },
    { label: "Extracting coverages and limits", done: !!p?.gaps },
    { label: "Finding gaps and red flags", done: p?.stageBenchmark !== undefined },
    { label: `Benchmarking vs ${stage} norms and grading`, done: !!p?.overallGrade },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <BackLink />
      <PageHeader
        emoji="📄"
        title="Policy Decoder"
        subtitle="Drop in your policy PDF. Get a grade and what's missing — in plain English. Read in your browser, nothing stored."
      />

      <Card className="print-hide text-center">
        <div className="mb-4">
          <p className="mb-2 text-sm font-semibold text-gray-700">Your stage</p>
          <div className="flex flex-wrap justify-center gap-2">
            {STAGES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStage(s)}
                aria-pressed={stage === s}
                className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                  stage === s
                    ? "border-corgi-500 bg-corgi-50 text-corgi-600"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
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
        <div className="flex flex-wrap items-center justify-center gap-3">
          <PrimaryButton onClick={() => inputRef.current?.click()} disabled={busy}>
            {status === "extracting"
              ? "Reading PDF…"
              : status === "analyzing"
                ? "Analyzing…"
                : "Upload policy PDF"}
          </PrimaryButton>
          <SampleButton onClick={() => run(SAMPLE_POLICY)} label="Try a sample policy" />
        </div>
        {fileName && <p className="mt-3 text-sm text-gray-500">{fileName}</p>}
      </Card>

      <div className="mt-8 space-y-6">
        {busy && status === "analyzing" && (
          <div className="print-hide">
            <Pipeline stages={stages} finished={false} />
          </div>
        )}
        {error && <ErrorNote message={error} />}

        {p && (
          <>
            <Card className="flex flex-col items-center gap-6 sm:flex-row">
              <div className="text-center">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Overall grade
                </p>
                {p.overallGrade ? (
                  <p className={`text-7xl font-bold ${gradeColor(p.overallGrade)}`}>
                    {p.overallGrade}
                  </p>
                ) : (
                  <p className="animate-pulse text-7xl font-bold text-gray-200">?</p>
                )}
              </div>
              <p className="text-gray-700">
                <Explain>{p.plainEnglishSummary}</Explain>
              </p>
            </Card>

            {!!p.coverages?.length && (
              <Card>
                <h2 className="mb-4 text-lg font-bold">Coverage breakdown</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                        <th className="py-2 pr-4">Coverage</th>
                        <th className="py-2 pr-4">Limit</th>
                        <th className="py-2">Verdict</th>
                      </tr>
                    </thead>
                    <tbody>
                      {p.coverages
                        .filter((c) => c?.type)
                        .map((c, i) => (
                          <tr key={i} className="border-b border-gray-100">
                            <td className="py-3 pr-4 font-medium">
                              <Explain>{c.type}</Explain>
                            </td>
                            <td className="py-3 pr-4 text-gray-600">{c.limit}</td>
                            <td className="py-3">{c.verdict && <Chip value={c.verdict} />}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {!!p.coverages?.length && p.stageBenchmark !== undefined && (
              <Card>
                <h2 className="mb-4 text-lg font-bold">Your limits vs {stage} norms</h2>
                <BenchmarkChart coverages={p.coverages.filter((c) => c?.type)} stage={stage} />
              </Card>
            )}

            {!!p.gaps?.length && (
              <div className="grid gap-4 sm:grid-cols-2">
                {p.gaps
                  .filter((g) => g?.title)
                  .map((g, i) => (
                    <Card key={i}>
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <h3 className="font-bold">
                          <Explain>{g.title}</Explain>
                        </h3>
                        {g.severity && <Chip value={g.severity} kind="severity" />}
                      </div>
                      <p className="text-sm text-gray-600">
                        <Explain>{g.why_it_matters}</Explain>
                      </p>
                    </Card>
                  ))}
              </div>
            )}

            {!!p.redFlags?.length && (
              <Card>
                <h2 className="mb-3 text-lg font-bold">🚩 Red flags in the fine print</h2>
                <ul className="space-y-3 text-sm text-gray-700">
                  {p.redFlags
                    .filter((f) => f?.plain)
                    .map((f, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-red-500">•</span>
                        <span>
                          <Explain>{f.plain}</Explain>{" "}
                          {f.quote && (
                            <button
                              type="button"
                              onClick={() => setActiveQuote(f.quote)}
                              className="print-hide font-semibold text-corgi-600 hover:underline"
                            >
                              show me in the policy ↗
                            </button>
                          )}
                        </span>
                      </li>
                    ))}
                </ul>
              </Card>
            )}

            {activeQuote && sourceText && (
              <div className="print-hide">
                <SourceViewer
                  text={sourceText}
                  activeQuote={activeQuote}
                  title="Your policy"
                  onClose={() => setActiveQuote("")}
                />
              </div>
            )}

            {p.stageBenchmark && (
              <Card>
                <h2 className="mb-2 text-lg font-bold">How you stack up at {stage}</h2>
                <p className="text-sm text-gray-700">
                  <Explain>{p.stageBenchmark}</Explain>
                </p>
              </Card>
            )}

            {final && p.brokerEmail?.subject && (
              <EmailCard title="✉️ Send this to your broker" email={p.brokerEmail} />
            )}

            {final && (
              <>
                <div className="print-hide rounded-2xl border border-corgi-100 bg-corgi-50 p-5 text-sm">
                  <p className="font-bold text-corgi-700">Got a customer contract too?</p>
                  <p className="mt-1 text-gray-700">
                    Run it through the{" "}
                    <Link href="/contract-parser" className="font-semibold underline">
                      Contract Parser
                    </Link>
                    , then open the{" "}
                    <Link href="/compliance-check" className="font-semibold underline">
                      Coverage Gap Check
                    </Link>{" "}
                    to see exactly where this policy falls short of their demands — with dollar
                    amounts.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <PrintButton />
                </div>
                <CorgiCTA text="Fix these gaps in 10 minutes → corgi.insure" />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
