import Link from "next/link";
import type { Metadata } from "next";
import { activeSince, decodeBadge } from "@/lib/badge";

export const metadata: Metadata = { title: "Coverage verification — Corgi Growth Labs" };

export default function BadgeView({ searchParams }: { searchParams: { d?: string } }) {
  const data = searchParams.d ? decodeBadge(searchParams.d) : null;

  if (!data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <p className="text-4xl">🐕</p>
        <h1 className="mt-3 text-2xl font-bold">Nothing to verify here</h1>
        <p className="mt-2 text-gray-600">
          This badge link is missing or malformed. Generate a fresh one in a few seconds.
        </p>
        <Link
          href="/badge"
          className="mt-6 inline-block rounded-full bg-corgi-500 px-6 py-3 font-semibold text-white transition hover:bg-corgi-600"
        >
          Create a badge
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:py-24">
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-corgi-500 text-3xl font-bold text-white">
          ✓
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-gray-400">
          Coverage verified via Corgi 🐕
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{data.company}</h1>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {data.coverages.map((c) => (
            <span
              key={c}
              className="rounded-full border border-corgi-100 bg-corgi-50 px-3 py-1 text-xs font-semibold text-corgi-700"
            >
              {c}
            </span>
          ))}
        </div>
        <p className="mt-4 text-sm text-gray-600">Active since {activeSince(data)}</p>
        <p className="mt-6 border-t border-gray-100 pt-4 text-xs text-gray-400">
          Demo — not a real verification. Built with{" "}
          <Link href="/" className="underline">
            Corgi Growth Labs
          </Link>
          .
        </p>
      </div>
      <p className="mt-8 text-center">
        <a
          href="https://corgi.insure"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-corgi-500 hover:underline"
        >
          Get covered like {data.company} → corgi.insure
        </a>
      </p>
    </div>
  );
}
