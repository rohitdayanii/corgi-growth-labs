import type { Metadata } from "next";
import Link from "next/link";
import { BENCHMARKS, STAGES, fmtUSD } from "@/lib/benchmarks";

export const metadata: Metadata = { title: "Methodology — Corgi Growth Labs" };

export default function Methodology() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/" className="mb-8 inline-block text-sm font-medium text-gray-500 hover:text-ink">
        ← All tools
      </Link>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">How the analysis works</h1>
      <p className="mt-3 text-gray-600">
        No black box. Here is exactly what is AI, what is curated data, and where the limits are.
      </p>

      <div className="prose-sm mt-10 space-y-10">
        <section>
          <h2 className="text-xl font-bold">What the AI does — and does not — do</h2>
          <p className="mt-2 text-sm text-gray-700">
            Claude (claude-sonnet-4-6) reads your documents and extracts structure: coverages,
            limits, exclusions, contract requirements. Every red flag must cite a verbatim passage
            from your document, which the UI pins back to the source text so you can verify it in
            two seconds. Dollar shortfalls in the Gap Check are computed in code from the
            extracted limits — the model never does the arithmetic. Benchmark bars come from the
            curated table below, not from generated text.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold">Grading rubric</h2>
          <table className="mt-3 w-full text-left text-sm">
            <tbody>
              {[
                ["A", "All core coverages at or above stage norms, no dangerous exclusions, clean conditions."],
                ["B", "Core coverages present, one limit below norm or one notable exclusion."],
                ["C", "A material gap: a missing core coverage, or multiple limits below stage norms."],
                ["D", "Multiple missing coverages or exclusions that gut a core coverage (e.g. an AI carve-out for an AI product)."],
                ["F", "Coverage that would not meaningfully respond to the claims a startup at this stage actually faces."],
              ].map(([g, desc]) => (
                <tr key={g} className="border-b border-gray-100">
                  <td className="w-12 py-2.5 text-lg font-bold">{g}</td>
                  <td className="py-2.5 text-gray-700">{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          <h2 className="text-xl font-bold">Benchmark limits by stage</h2>
          <p className="mt-2 text-sm text-gray-700">
            Directional norms for US venture-backed startups, based on published carrier
            guidelines and broker market commentary (2025–2026). Your numbers will vary with
            revenue, headcount and industry.
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                  <th className="py-2 pr-4">Coverage</th>
                  {STAGES.map((s) => (
                    <th key={s} className="py-2 pr-4">{s}</th>
                  ))}
                  <th className="py-2">Typical premium</th>
                </tr>
              </thead>
              <tbody>
                {BENCHMARKS.map((b) => (
                  <tr key={b.category} className="border-b border-gray-100">
                    <td className="py-2.5 pr-4 font-semibold">{b.category}</td>
                    {STAGES.map((s) => (
                      <td key={s} className="py-2.5 pr-4 text-gray-600">{fmtUSD(b.norms[s])}</td>
                    ))}
                    <td className="py-2.5 text-gray-600">{b.premium}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold">Honest limits</h2>
          <ul className="mt-2 space-y-2 text-sm text-gray-700">
            <li className="flex gap-2">
              <span className="text-corgi-500">•</span> This is an analysis aid, not legal or
              insurance advice. Verify anything load-bearing with your broker before acting.
            </li>
            <li className="flex gap-2">
              <span className="text-corgi-500">•</span> PDF extraction can miss text in scanned or
              image-based policies — paste text directly if results look thin.
            </li>
            <li className="flex gap-2">
              <span className="text-corgi-500">•</span> Nothing is stored server-side. Documents
              are processed in memory per request; tool results live only in your browser&apos;s
              localStorage so the tools can hand off to each other.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
