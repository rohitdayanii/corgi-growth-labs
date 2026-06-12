"use client";

import Link from "next/link";
import { BENCHMARKS, fmtUSD } from "@/lib/benchmarks";
import type { PolicyResult, Stage } from "@/lib/types";

// Deterministic comparison of the policy's extracted limits against curated
// stage norms — rendered from data, not LLM prose.
export function BenchmarkChart({
  coverages,
  stage,
}: {
  coverages: PolicyResult["coverages"];
  stage: Stage;
}) {
  const rows = BENCHMARKS.map((b) => {
    const matched = coverages.filter(
      (c) => c?.type && b.match.test(c.type) && c.verdict !== "missing" && c.limitUSD
    );
    const yours = matched.length ? Math.max(...matched.map((c) => c.limitUSD as number)) : 0;
    const norm = b.norms[stage];
    return { ...b, yours, norm, scale: Math.max(yours, norm) };
  });

  return (
    <div>
      <div className="space-y-4">
        {rows.map((r) => {
          const color =
            r.yours >= r.norm ? "bg-green-500" : r.yours > 0 ? "bg-corgi-500" : "bg-red-500";
          return (
            <div key={r.category}>
              <div className="mb-1 flex items-baseline justify-between text-sm">
                <span className="font-semibold">{r.category}</span>
                <span className="text-xs text-gray-500">
                  you: <span className="font-semibold text-ink">{r.yours ? fmtUSD(r.yours) : "none"}</span>
                  {" · "}
                  {stage} norm: {fmtUSD(r.norm)}
                </span>
              </div>
              <div className="space-y-1">
                <div className="h-2.5 rounded-full bg-gray-100">
                  <div
                    className={`h-2.5 rounded-full ${color} transition-all`}
                    style={{ width: `${r.yours ? Math.max(4, (r.yours / r.scale) * 100) : 0}%` }}
                  />
                </div>
                <div className="h-2.5 rounded-full bg-gray-100">
                  <div
                    className="h-2.5 rounded-full bg-gray-300"
                    style={{ width: `${(r.norm / r.scale) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-gray-400">
        Orange/red = below your stage norm (gray bar). Curated market data, not AI output —{" "}
        <Link href="/methodology" className="underline hover:text-ink">
          see methodology and pricing
        </Link>
        .
      </p>
    </div>
  );
}
