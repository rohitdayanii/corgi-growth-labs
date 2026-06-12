"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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
  PrintButton,
} from "@/components/ui";
import { analyze, analyzeStream } from "@/lib/analyze";
import { fmtUSD } from "@/lib/benchmarks";
import { SAMPLE_CONTRACT, SAMPLE_POLICY } from "@/lib/samples";
import {
  ago,
  loadContract,
  loadPolicy,
  saveContract,
  savePolicy,
  type SavedContract,
  type SavedPolicy,
} from "@/lib/storage";
import type { ContractResult, CrosswalkResult, PolicyResult } from "@/lib/types";

export default function ComplianceCheck() {
  const [policy, setPolicy] = useState<SavedPolicy | null>(null);
  const [contract, setContract] = useState<SavedContract | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [phase, setPhase] = useState<"idle" | "demo" | "checking">("idle");
  const [demoStep, setDemoStep] = useState("");
  const [error, setError] = useState("");
  const [p, setP] = useState<Partial<CrosswalkResult> | null>(null);
  const [final, setFinal] = useState(false);

  useEffect(() => {
    setPolicy(loadPolicy());
    setContract(loadContract());
    setLoaded(true);
  }, []);

  async function runCheck(pol: SavedPolicy, con: SavedContract) {
    setPhase("checking");
    setError("");
    setP(null);
    setFinal(false);
    try {
      const input = JSON.stringify({ policy: pol.result, contract: con.result });
      const result = await analyzeStream<CrosswalkResult>("crosswalk", input, setP);
      setP(result);
      setFinal(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gap check failed.");
    } finally {
      setPhase("idle");
    }
  }

  // One-click full demo: decode the sample policy and parse the sample MSA in
  // parallel, then cross-check them.
  async function runFullDemo() {
    setPhase("demo");
    setError("");
    setP(null);
    setFinal(false);
    try {
      setDemoStep("Decoding the sample policy and parsing the sample MSA (two analyses, in parallel)…");
      const [polRes, conRes] = await Promise.all([
        analyze<PolicyResult>(
          "policy",
          `FOUNDER CONTEXT: company stage = Seed\n\nPOLICY TEXT:\n${SAMPLE_POLICY}`
        ),
        analyze<ContractResult>("contract", SAMPLE_CONTRACT),
      ]);
      const pol = { result: polRes, sourceText: SAMPLE_POLICY, stage: "Seed" as const, savedAt: Date.now() };
      const con = { result: conRes, sourceText: SAMPLE_CONTRACT, savedAt: Date.now() };
      savePolicy(pol);
      saveContract(con);
      setPolicy(pol);
      setContract(con);
      setDemoStep("");
      await runCheck(pol, con);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Demo failed.");
      setPhase("idle");
      setDemoStep("");
    }
  }

  const stages = [
    { label: "Loading your decoded policy and parsed contract", done: !!p },
    { label: "Matching every requirement to your coverage", done: p?.conflicts !== undefined },
    { label: "Hunting for exclusion conflicts", done: p?.bottomLine !== undefined },
    { label: "Writing the bottom line", done: !!p?.bottomLine },
  ];

  const rows = (p?.rows ?? []).filter((r) => r?.requirement);
  const counts = {
    met: rows.filter((r) => r.status === "met").length,
    short: rows.filter((r) => r.status === "short").length,
    missing: rows.filter((r) => r.status === "missing").length,
  };
  // Dollar shortfall computed in code from the structured limits — not LLM math.
  const shortfall = rows.reduce(
    (sum, r) =>
      r.status === "short" && r.requiredUSD && r.yourUSD
        ? sum + Math.max(0, r.requiredUSD - r.yourUSD)
        : r.status === "missing" && r.requiredUSD
          ? sum + r.requiredUSD
          : sum,
    0
  );

  const ready = policy && contract;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <BackLink />
      <PageHeader
        emoji="⚖️"
        title="Coverage Gap Check"
        subtitle="The big one: does what you have cover what the contract wants? Line by line, with the dollar gaps."
      />

      <div className="print-hide grid gap-4 sm:grid-cols-2">
        <Card className={policy ? "border-green-200" : ""}>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Input 1</p>
          {policy ? (
            <>
              <p className="mt-1 font-bold">✅ Policy decoded</p>
              <p className="mt-1 text-sm text-gray-600">
                Grade {policy.result.overallGrade} · {policy.stage} · saved {ago(policy.savedAt)}
              </p>
            </>
          ) : (
            <>
              <p className="mt-1 font-bold">Your policy</p>
              <p className="mt-1 text-sm text-gray-600">
                Not decoded yet —{" "}
                <Link href="/policy-decoder" className="font-semibold text-corgi-600 underline">
                  run the Policy Decoder
                </Link>{" "}
                and come back. Results stay in your browser.
              </p>
            </>
          )}
        </Card>
        <Card className={contract ? "border-green-200" : ""}>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Input 2</p>
          {contract ? (
            <>
              <p className="mt-1 font-bold">✅ Contract parsed</p>
              <p className="mt-1 text-sm text-gray-600">
                {contract.result.requirements.length} requirements · saved {ago(contract.savedAt)}
              </p>
            </>
          ) : (
            <>
              <p className="mt-1 font-bold">The customer contract</p>
              <p className="mt-1 text-sm text-gray-600">
                Not parsed yet —{" "}
                <Link href="/contract-parser" className="font-semibold text-corgi-600 underline">
                  run the Contract Parser
                </Link>{" "}
                and come back. Results stay in your browser.
              </p>
            </>
          )}
        </Card>
      </div>

      {loaded && (
        <div className="print-hide mt-6 flex flex-wrap items-center justify-center gap-3">
          {ready && (
            <PrimaryButton onClick={() => runCheck(policy, contract)} disabled={phase !== "idle"}>
              {phase === "checking" ? "Checking…" : "Run gap check"}
            </PrimaryButton>
          )}
          <button
            type="button"
            onClick={runFullDemo}
            disabled={phase !== "idle"}
            className={`rounded-full px-6 py-3 font-semibold transition disabled:opacity-40 ${
              ready
                ? "border border-gray-200 text-gray-700 hover:border-corgi-500 hover:text-corgi-600"
                : "bg-corgi-500 text-white hover:bg-corgi-600"
            }`}
          >
            {phase === "demo" ? "Running demo…" : "▶ Run the full demo (sample policy vs sample MSA)"}
          </button>
        </div>
      )}

      <div className="mt-8 space-y-6">
        {demoStep && (
          <Card className="print-hide text-center text-sm text-gray-600">
            <span className="mr-2 inline-block h-3 w-3 animate-ping rounded-full bg-corgi-500" />
            {demoStep}
          </Card>
        )}
        {phase === "checking" && (
          <div className="print-hide">
            <Pipeline stages={stages} finished={false} />
          </div>
        )}
        {error && <ErrorNote message={error} />}

        {rows.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Card className="text-center">
                <p className="text-3xl font-bold text-green-600">{counts.met}</p>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Met</p>
              </Card>
              <Card className="text-center">
                <p className="text-3xl font-bold text-orange-500">{counts.short}</p>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Short</p>
              </Card>
              <Card className="text-center">
                <p className="text-3xl font-bold text-red-600">{counts.missing}</p>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Missing</p>
              </Card>
              <Card className="text-center">
                <p className="text-3xl font-bold text-ink">{shortfall ? fmtUSD(shortfall) : "—"}</p>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Coverage shortfall
                </p>
              </Card>
            </div>

            <Card>
              <h2 className="mb-4 text-lg font-bold">Requirement-by-requirement</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                      <th className="py-2 pr-4">They require</th>
                      <th className="py-2 pr-4">Limit</th>
                      <th className="py-2 pr-4">You have</th>
                      <th className="py-2 pr-4">Verdict</th>
                      <th className="py-2">Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i} className="border-b border-gray-100 align-top">
                        <td className="py-3 pr-4 font-medium">
                          <Explain>{r.requirement}</Explain>
                        </td>
                        <td className="py-3 pr-4 text-gray-600">{r.requiredLimit}</td>
                        <td className="py-3 pr-4 text-gray-600">
                          {r.yourCoverage}
                          {r.yourLimit && r.yourLimit !== "None" ? ` · ${r.yourLimit}` : ""}
                          {r.status === "short" && r.requiredUSD && r.yourUSD ? (
                            <span className="ml-1 font-semibold text-red-600">
                              ({fmtUSD(r.requiredUSD - r.yourUSD)} short)
                            </span>
                          ) : null}
                        </td>
                        <td className="py-3 pr-4">{r.status && <Chip value={r.status} />}</td>
                        <td className="py-3 text-gray-600">
                          <Explain>{r.note}</Explain>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-gray-400">
                Dollar shortfalls are computed from the extracted limits, not generated text.
              </p>
            </Card>

            {!!p?.conflicts?.length && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                <h2 className="mb-2 text-lg font-bold text-red-800">
                  💥 Direct conflicts between the contract and your policy
                </h2>
                <ul className="space-y-2 text-sm text-red-900">
                  {p.conflicts.map((c, i) => (
                    <li key={i} className="flex gap-2">
                      <span>•</span>{" "}
                      <span>
                        <Explain>{c}</Explain>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {p?.bottomLine && (
              <Card className="border-corgi-100 bg-corgi-50">
                <h2 className="mb-2 text-lg font-bold">The bottom line</h2>
                <p className="text-sm text-gray-800">
                  <Explain>{p.bottomLine}</Explain>
                </p>
              </Card>
            )}

            {final && (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <PrintButton label="Download gap report (PDF)" />
                </div>
                <CorgiCTA text="Close every gap in this table before the deal closes → corgi.insure" />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
