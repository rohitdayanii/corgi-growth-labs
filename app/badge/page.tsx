"use client";

import { useMemo, useState } from "react";
import { BackLink, Card, PageHeader, PrimaryButton } from "@/components/ui";
import { badgeSvg, BadgeData, COVERAGE_OPTIONS, encodeBadge, MONTHS } from "@/lib/badge";

export default function BadgeBuilder() {
  const [company, setCompany] = useState("");
  const [coverages, setCoverages] = useState<string[]>([]);
  const [month, setMonth] = useState("01");
  const [year, setYear] = useState("2026");
  const [generated, setGenerated] = useState<BadgeData | null>(null);
  const [copied, setCopied] = useState(false);

  const ready = company.trim().length > 0 && coverages.length > 0;

  const viewUrl = useMemo(() => {
    if (!generated) return "";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/badge/view?d=${encodeBadge(generated)}`;
  }, [generated]);

  const embedSnippet = useMemo(() => {
    if (!generated) return "";
    return `<a href="${viewUrl}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border:1px solid #e5e7eb;border-radius:9999px;font-family:Inter,system-ui,sans-serif;font-size:13px;color:#111;text-decoration:none;background:#fff"><span style="display:inline-block;width:16px;height:16px;border-radius:9999px;background:#FF5A1F;color:#fff;text-align:center;line-height:16px;font-size:11px;font-weight:700">✓</span>Insured · verified via Corgi</a>`;
  }, [generated, viewUrl]);

  function toggleCoverage(c: string) {
    setCoverages((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  function downloadSvg() {
    if (!generated) return;
    const blob = new Blob([badgeSvg(generated)], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${generated.company.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-insured-badge.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copyEmbed() {
    await navigator.clipboard.writeText(embedSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <BackLink />
      <PageHeader
        emoji="✅"
        title="Insured Badge"
        subtitle="Show enterprise buyers you are covered before they even ask. Generate a shareable verification page, an embed snippet, and a downloadable badge."
      />
      <p className="mb-6 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">
        Demo — not a real verification
      </p>

      <Card>
        <div className="space-y-5">
          <div>
            <label htmlFor="company" className="mb-1 block text-sm font-semibold text-gray-700">
              Company name
            </label>
            <input
              id="company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Nimbus Analytics, Inc."
              className="w-full rounded-xl border border-gray-200 p-3 text-sm focus:border-corgi-500 focus:outline-none"
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-gray-700">Coverages</p>
            <div className="flex flex-wrap gap-2">
              {COVERAGE_OPTIONS.map((c) => {
                const active = coverages.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCoverage(c)}
                    aria-pressed={active}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? "border-corgi-500 bg-corgi-50 text-corgi-600"
                        : "border-gray-200 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    {active ? "✓ " : ""}
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <label htmlFor="month" className="mb-1 block text-sm font-semibold text-gray-700">
                Policy effective month
              </label>
              <select
                id="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full rounded-xl border border-gray-200 p-3 text-sm focus:border-corgi-500 focus:outline-none"
              >
                {MONTHS.map((m, i) => (
                  <option key={m} value={String(i + 1).padStart(2, "0")}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label htmlFor="year" className="mb-1 block text-sm font-semibold text-gray-700">
                Year
              </label>
              <select
                id="year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full rounded-xl border border-gray-200 p-3 text-sm focus:border-corgi-500 focus:outline-none"
              >
                {["2023", "2024", "2025", "2026"].map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          <PrimaryButton
            onClick={() => setGenerated({ company: company.trim(), coverages, month, year })}
            disabled={!ready}
          >
            Generate badge
          </PrimaryButton>
        </div>
      </Card>

      {generated && (
        <div className="mt-8 space-y-6">
          <Card>
            <h2 className="mb-3 text-lg font-bold">Your badge</h2>
            <div
              className="inline-block"
              dangerouslySetInnerHTML={{ __html: badgeSvg(generated) }}
            />
            <div className="mt-4 flex flex-wrap gap-3">
              <PrimaryButton onClick={downloadSvg}>Download SVG</PrimaryButton>
              <a
                href={viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-gray-200 px-6 py-3 text-sm font-semibold transition hover:border-corgi-500 hover:text-corgi-600"
              >
                Open verification page →
              </a>
            </div>
          </Card>

          <Card>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg font-bold">Embed on your site</h2>
              <button
                type="button"
                onClick={copyEmbed}
                className="rounded-full border border-gray-200 px-4 py-1.5 text-sm font-semibold transition hover:border-corgi-500 hover:text-corgi-600"
              >
                {copied ? "Copied ✓" : "Copy snippet"}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-xl bg-gray-50 p-4 text-xs text-gray-700">
              {embedSnippet}
            </pre>
          </Card>
        </div>
      )}
    </div>
  );
}
