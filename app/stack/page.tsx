"use client";

import { useRef, useState } from "react";
import {
  BackLink,
  Card,
  CorgiCTA,
  ErrorNote,
  PageHeader,
  PrimaryButton,
  PrintButton,
  SampleButton,
} from "@/components/ui";
import { Explain, Term } from "@/components/Explain";
import { analyze } from "@/lib/analyze";
import { fmtUSD } from "@/lib/benchmarks";
import { extractPdfText } from "@/lib/extract-pdf";
import { SAMPLE_STACK } from "@/lib/samples";
import type { StackResult } from "@/lib/types";

const CATEGORIES = ["D&O", "E&O", "Cyber", "GL", "EPL", "AI Liability"] as const;

type PolicyEntry = {
  name: string;
  status: "extracting" | "analyzing" | "done" | "error";
  error?: string;
  result?: StackResult;
};

export default function Stack() {
  const [entries, setEntries] = useState<PolicyEntry[]>([]);
  const [globalError, setGlobalError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const busy = entries.some((e) => e.status === "extracting" || e.status === "analyzing");
  const results = entries.filter((e) => e.status === "done" && e.result).map((e) => e.result!);

  function update(idx: number, patch: Partial<PolicyEntry>) {
    setEntries((prev) => prev.map((e, i) => (i === idx ? { ...e, ...patch } : e)));
  }

  async function analyzeText(idx: number, text: string) {
    update(idx, { status: "analyzing" });
    try {
      const result = await analyze<StackResult>("stack", text);
      update(idx, { status: "done", result });
    } catch (e) {
      update(idx, { status: "error", error: e instanceof Error ? e.message : "Failed." });
    }
  }

  async function onFiles(files: File[]) {
    setGlobalError("");
    const base = entries.length;
    setEntries((prev) => [
      ...prev,
      ...files.map((f) => ({ name: f.name, status: "extracting" as const })),
    ]);
    await Promise.all(
      files.map(async (f, i) => {
        const idx = base + i;
        try {
          const text = await extractPdfText(f);
          await analyzeText(idx, text);
        } catch (e) {
          update(idx, { status: "error", error: e instanceof Error ? e.message : "Failed." });
        }
      })
    );
  }

  async function runSample() {
    setGlobalError("");
    setEntries(SAMPLE_STACK.map((s) => ({ name: s.name, status: "analyzing" as const })));
    await Promise.all(SAMPLE_STACK.map((s, i) => analyzeSample(i, s.text)));
  }

  async function analyzeSample(idx: number, text: string) {
    try {
      const result = await analyze<StackResult>("stack", text);
      setEntries((prev) => prev.map((e, i) => (i === idx ? { ...e, status: "done", result } : e)));
    } catch (e) {
      setEntries((prev) =>
        prev.map((en, i) =>
          i === idx
            ? { ...en, status: "error", error: e instanceof Error ? e.message : "Failed." }
            : en
        )
      );
    }
  }

  // Merge all policies into one coverage map: best limit per category.
  const map = CATEGORIES.map((cat) => {
    const hits = results.flatMap((r) =>
      r.coverages
        .filter((c) => c.category === cat)
        .map((c) => ({ ...c, policy: r.policyName, carrier: r.carrier }))
    );
    const best = hits.sort((a, b) => (b.limitUSD ?? 0) - (a.limitUSD ?? 0))[0];
    return { cat, best, count: hits.length };
  });
  const carveOuts = results.filter((r) => r.aiCarveOut);
  const aiCovered = map.find((m) => m.cat === "AI Liability")?.best;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <BackLink />
      <PageHeader
        emoji="🗂"
        title="Insurance Stack"
        subtitle="Coverage spread across a few PDFs from different companies? Upload them all — see one map, and where the holes are."
      />

      <Card className="print-hide text-center">
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length) onFiles(files);
            e.target.value = "";
          }}
        />
        <div className="flex flex-wrap items-center justify-center gap-3">
          <PrimaryButton onClick={() => inputRef.current?.click()} disabled={busy}>
            {busy ? "Working…" : entries.length ? "Add more policies" : "Upload policy PDFs"}
          </PrimaryButton>
          <SampleButton onClick={runSample} label="Try a sample 3-policy stack" />
          {entries.length > 0 && !busy && (
            <button
              type="button"
              onClick={() => setEntries([])}
              className="text-sm font-medium text-gray-500 hover:text-ink"
            >
              Clear
            </button>
          )}
        </div>
        <p className="mt-3 text-xs text-gray-400">
          Select multiple PDFs at once — they are read in your browser and analyzed in parallel.
        </p>
      </Card>

      <div className="mt-8 space-y-6">
        {globalError && <ErrorNote message={globalError} />}

        {entries.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-3">
            {entries.map((e, i) => (
              <Card key={i} className={e.status === "error" ? "border-red-200" : ""}>
                <p className="truncate text-sm font-bold">
                  {e.result?.policyName ?? e.name}
                </p>
                {e.status === "done" && e.result ? (
                  <>
                    <p className="text-xs text-gray-500">{e.result.carrier}</p>
                    <ul className="mt-2 space-y-1 text-xs text-gray-600">
                      {e.result.coverages.map((c, j) => (
                        <li key={j}>
                          {c.type} — <span className="font-semibold">{c.limit}</span>
                        </li>
                      ))}
                    </ul>
                    {e.result.aiCarveOut && (
                      <p className="mt-2 rounded-lg bg-red-50 px-2 py-1 text-xs font-semibold text-red-700">
                        ⚠ AI carve-out
                      </p>
                    )}
                  </>
                ) : e.status === "error" ? (
                  <p className="mt-1 text-xs text-red-600">{e.error}</p>
                ) : (
                  <p className="mt-1 animate-pulse text-xs text-gray-400">
                    {e.status === "extracting" ? "Reading PDF…" : "Analyzing…"}
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}

        {results.length > 0 && !busy && (
          <>
            <Card>
              <h2 className="mb-1 text-lg font-bold">Your coverage map</h2>
              <p className="mb-4 text-sm text-gray-500">
                Merged across {results.length} {results.length === 1 ? "policy" : "policies"} —
                best limit per category.
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {map.map(({ cat, best }) => (
                  <div
                    key={cat}
                    className={`rounded-xl border-2 p-4 ${
                      best
                        ? "border-green-200 bg-green-50"
                        : cat === "AI Liability" && carveOuts.length
                          ? "border-red-300 border-dashed bg-red-50"
                          : "border-dashed border-gray-200"
                    }`}
                  >
                    <p className="text-sm font-bold">
                      <Term term={cat} />
                    </p>
                    {best ? (
                      <>
                        <p className="mt-1 text-xl font-bold text-green-700">
                          {best.limitUSD ? fmtUSD(best.limitUSD) : best.limit}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-gray-500">
                          via {best.policy}
                        </p>
                      </>
                    ) : (
                      <p
                        className={`mt-1 text-sm font-semibold ${
                          cat === "AI Liability" && carveOuts.length ? "text-red-600" : "text-gray-400"
                        }`}
                      >
                        Not covered
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </Card>

            {carveOuts.length > 0 && !aiCovered && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                <h2 className="mb-2 text-lg font-bold text-red-800">
                  🕳 The AI hole in your stack
                </h2>
                <p className="text-sm text-red-900">
                  {carveOuts.length === 1
                    ? "One of your policies explicitly carves out"
                    : `${carveOuts.length} of your policies explicitly carve out`}{" "}
                  AI-generated output, and nothing in the stack covers AI liability. If your product ships AI features, incidents land entirely on your
                  balance sheet.
                </p>
              </div>
            )}

            {results.some((r) => r.keyExclusions?.length) && (
              <Card>
                <h2 className="mb-3 text-lg font-bold">Key exclusions across the stack</h2>
                <div className="space-y-3 text-sm">
                  {results
                    .filter((r) => r.keyExclusions?.length)
                    .map((r, i) => (
                      <div key={i}>
                        <p className="font-semibold">{r.policyName}</p>
                        <ul className="mt-1 space-y-1 text-gray-600">
                          {r.keyExclusions.map((x, j) => (
                            <li key={j} className="flex gap-2">
                              <span className="text-orange-500">•</span>{" "}
                              <span>
                                <Explain>{x}</Explain>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                </div>
              </Card>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <PrintButton label="Download stack report (PDF)" />
            </div>
            <CorgiCTA text="One carrier, one policy, no holes → corgi.insure" />
          </>
        )}
      </div>
    </div>
  );
}
