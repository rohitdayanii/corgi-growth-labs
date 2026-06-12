"use client";

import { useState } from "react";
import { Explain } from "@/components/Explain";
import { Pipeline } from "@/components/Pipeline";
import {
  BackLink,
  Card,
  Chip,
  CorgiCTA,
  ErrorNote,
  PageHeader,
  PrimaryButton,
  SampleButton,
} from "@/components/ui";
import { analyzeStream } from "@/lib/analyze";
import { SAMPLE_AI_FLAGS, SAMPLE_AI_PRODUCT } from "@/lib/samples";
import type { ScanResult } from "@/lib/types";

const FLAGS = [
  { key: "outputsShown", label: "LLM outputs are shown to users" },
  { key: "agentActions", label: "Agents take real-world actions (refunds, emails, API calls)" },
  { key: "handlesPII", label: "Handles personal data (PII)" },
  { key: "generatesCode", label: "Generates code" },
  { key: "customerDecisions", label: "Makes customer-facing decisions" },
] as const;

type FlagKey = (typeof FLAGS)[number]["key"];

function ScoreDial({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const r = 70;
  const circumference = Math.PI * r; // half circle
  const filled = (clamped / 100) * circumference;
  const color = clamped >= 70 ? "#dc2626" : clamped >= 40 ? "#FF5A1F" : "#16a34a";
  return (
    <div className="flex flex-col items-center">
      <svg width="200" height="120" viewBox="0 0 200 120" role="img" aria-label={`Risk score ${clamped} out of 100`}>
        <path d="M 30 110 A 70 70 0 0 1 170 110" fill="none" stroke="#f3f4f6" strokeWidth="16" strokeLinecap="round" />
        <path
          d="M 30 110 A 70 70 0 0 1 170 110"
          fill="none"
          stroke={color}
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference}`}
        />
        <text x="100" y="95" textAnchor="middle" fontSize="40" fontWeight="700" fill="#111">
          {clamped}
        </text>
        <text x="100" y="113" textAnchor="middle" fontSize="12" fill="#6b7280">
          / 100 risk score
        </text>
      </svg>
    </div>
  );
}

export default function AiLiabilityScan() {
  const [description, setDescription] = useState("");
  const [flags, setFlags] = useState<Record<FlagKey, boolean>>({
    outputsShown: false,
    agentActions: false,
    handlesPII: false,
    generatesCode: false,
    customerDecisions: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [p, setP] = useState<Partial<ScanResult> | null>(null);
  const [final, setFinal] = useState(false);

  async function run(desc: string, f: Record<FlagKey, boolean>) {
    setLoading(true);
    setError("");
    setP(null);
    setFinal(false);
    const input = `PRODUCT DESCRIPTION:\n${desc}\n\nPRODUCT CHARACTERISTICS:\n${FLAGS.map(
      (fl) => `- ${fl.label}: ${f[fl.key] ? "YES" : "NO"}`
    ).join("\n")}`;
    try {
      const result = await analyzeStream<ScanResult>("ai-scan", input, setP);
      setP(result);
      setFinal(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scan failed.");
    } finally {
      setLoading(false);
    }
  }

  const stages = [
    { label: "Reading product description", done: !!p },
    { label: "Mapping concrete exposure scenarios", done: p?.whyEOWontCover !== undefined },
    { label: "Checking E&O carve-outs", done: p?.recommendedCoverage !== undefined },
    { label: "Scoring your exposure", done: p?.riskScore !== undefined },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <BackLink />
      <PageHeader
        emoji="🤖"
        title="AI Liability Scanner"
        subtitle="Tell us what your AI does. We show what could go wrong — with real examples — and why your insurance might not cover it."
      />

      <Card className="print-hide">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What does your product do? Who uses it, what do the models decide, what actions can they take?"
          rows={5}
          className="w-full resize-y rounded-xl border border-gray-200 p-4 text-sm focus:border-corgi-500 focus:outline-none"
        />
        <fieldset className="mt-4">
          <legend className="mb-2 text-sm font-semibold text-gray-700">
            Check everything that applies:
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {FLAGS.map((f) => (
              <label
                key={f.key}
                className="flex cursor-pointer items-start gap-2 rounded-xl border border-gray-100 p-3 text-sm hover:border-corgi-100"
              >
                <input
                  type="checkbox"
                  checked={flags[f.key]}
                  onChange={() => setFlags((prev) => ({ ...prev, [f.key]: !prev[f.key] }))}
                  className="mt-0.5 h-4 w-4 accent-corgi-500"
                />
                {f.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-5 flex flex-wrap gap-3">
          <PrimaryButton
            onClick={() => run(description, flags)}
            disabled={loading || description.trim().length < 20}
          >
            {loading ? "Scanning…" : "Scan my exposure"}
          </PrimaryButton>
          <SampleButton
            onClick={() => {
              setDescription(SAMPLE_AI_PRODUCT);
              setFlags(SAMPLE_AI_FLAGS);
              run(SAMPLE_AI_PRODUCT, SAMPLE_AI_FLAGS);
            }}
            label="Try a sample AI product"
          />
        </div>
      </Card>

      <div className="mt-8 space-y-6">
        {loading && (
          <div className="print-hide">
            <Pipeline stages={stages} finished={false} />
          </div>
        )}
        {error && <ErrorNote message={error} />}

        {p && (
          <>
            {p.riskScore !== undefined && (
              <Card className="flex flex-col items-center">
                <ScoreDial score={p.riskScore} />
              </Card>
            )}

            {!!p.exposures?.length && (
              <div className="grid gap-4 sm:grid-cols-2">
                {p.exposures
                  .filter((ex) => ex?.name)
                  .map((ex, i) => (
                    <Card key={i}>
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <h3 className="font-bold">{ex.name}</h3>
                        {ex.severity && <Chip value={ex.severity} kind="severity" />}
                      </div>
                      <p className="text-sm text-gray-600">
                        <span className="font-semibold text-gray-700">How it goes wrong: </span>
                        <Explain>{ex.scenario}</Explain>
                      </p>
                    </Card>
                  ))}
              </div>
            )}

            {p.whyEOWontCover && (
              <div className="rounded-2xl border border-orange-200 bg-orange-50 p-6">
                <h2 className="mb-2 text-lg font-bold text-orange-800">
                  ⚠️ Why your E&O probably will not pay
                </h2>
                <p className="text-sm text-orange-900">
                  <Explain>{p.whyEOWontCover}</Explain>
                </p>
              </div>
            )}

            {p.recommendedCoverage && (
              <Card>
                <h2 className="mb-2 text-lg font-bold">What you actually need</h2>
                <p className="text-sm text-gray-700">
                  <Explain>{p.recommendedCoverage}</Explain>
                </p>
              </Card>
            )}

            {final && (
              <CorgiCTA text="Corgi is one of the only carriers underwriting AI liability → corgi.insure" />
            )}
          </>
        )}
      </div>
    </div>
  );
}
