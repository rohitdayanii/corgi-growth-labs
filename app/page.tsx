import Link from "next/link";

const tools = [
  {
    href: "/policy-decoder",
    emoji: "📄",
    name: "Policy Decoder",
    blurb: "Upload your policy. Get a grade and what's missing — in plain English.",
    cta: "Decode my policy",
  },
  {
    href: "/contract-parser",
    emoji: "🔍",
    name: "Contract Parser",
    blurb: "Paste the customer contract. See what insurance they want + a checklist.",
    cta: "Parse a contract",
  },
  {
    href: "/ai-liability-scan",
    emoji: "🤖",
    name: "AI Liability Scanner",
    blurb: "Shipping AI? Most insurance quietly leaves it out. See your exposure.",
    cta: "Scan my exposure",
  },
  {
    href: "/badge",
    emoji: "✅",
    name: "Insured Badge",
    blurb: "Closing a deal? Make a shareable 'we're covered' badge in seconds.",
    cta: "Make my badge",
  },
];

const powerTools = [
  {
    href: "/compliance-check",
    emoji: "⚖️",
    name: "Coverage Gap Check",
    blurb:
      "The big one: does what you have cover what the contract wants? Line by line, with the dollar gaps in red.",
    cta: "Run the gap check",
  },
  {
    href: "/stack",
    emoji: "🗂",
    name: "Insurance Stack",
    blurb:
      "Coverage in 3 PDFs from 3 companies? Upload them all, see one map — with the holes glowing red.",
    cta: "Map my stack",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <section className="py-20 text-center sm:py-28">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-corgi-100 bg-corgi-50 px-4 py-1.5 text-sm font-medium text-corgi-700">
          🐕 Six free tools. No signup. Nothing stored.
        </p>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
          Free tools for founders who{" "}
          <span className="text-corgi-500">hate insurance paperwork</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-gray-600">
          You didn&apos;t start a company to read fine print. We read it for you — and explain
          every confusing word. Minutes, not meetings.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/compliance-check"
            className="rounded-full bg-corgi-500 px-6 py-3 font-semibold text-white transition hover:bg-corgi-600"
          >
            ▶ Run the full demo
          </Link>
          <a
            href="https://corgi.insure"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-gray-200 px-6 py-3 font-semibold transition hover:border-gray-300"
          >
            Visit corgi.insure
          </a>
        </div>
      </section>

      <section className="pb-10">
        <div className="grid gap-6 lg:grid-cols-2">
          {powerTools.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="group rounded-2xl border-2 border-corgi-100 bg-corgi-50/40 p-8 transition hover:border-corgi-500 hover:shadow-lg hover:shadow-corgi-50"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="text-3xl">{t.emoji}</span>
                <span className="rounded-full bg-corgi-500 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                  Power tool
                </span>
              </div>
              <h2 className="text-xl font-bold tracking-tight">{t.name}</h2>
              <p className="mt-2 text-gray-600">{t.blurb}</p>
              <p className="mt-4 font-semibold text-corgi-500 group-hover:underline">{t.cta} →</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 pb-16 sm:grid-cols-2">
        {tools.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="group rounded-2xl border border-gray-200 p-8 transition hover:border-corgi-500 hover:shadow-lg hover:shadow-corgi-50"
          >
            <div className="mb-4 text-3xl">{t.emoji}</div>
            <h2 className="text-xl font-bold tracking-tight">{t.name}</h2>
            <p className="mt-2 text-gray-600">{t.blurb}</p>
            <p className="mt-4 font-semibold text-corgi-500 group-hover:underline">{t.cta} →</p>
          </Link>
        ))}
      </section>

      <section className="border-t border-gray-100 pb-20 pt-10 text-center text-sm text-gray-500">
        <p className="mx-auto max-w-xl">
          See a confusing word? Hover or tap it for a plain-English meaning — everywhere on the
          site.{" "}
          <Link href="/methodology" className="font-medium text-ink underline decoration-corgi-500 underline-offset-2">
            How it works
          </Link>
        </p>
      </section>
    </div>
  );
}
