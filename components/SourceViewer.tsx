"use client";

import { useEffect, useRef } from "react";

// Locate a quote in the source document. Exact match first, then a
// whitespace-tolerant regex fallback (PDF extraction mangles spacing).
function findRange(source: string, quote: string): [number, number] | null {
  if (!quote) return null;
  const i = source.indexOf(quote);
  if (i !== -1) return [i, i + quote.length];
  const pattern = quote
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\s+/g, "\\s+");
  try {
    const m = source.match(new RegExp(pattern));
    if (m && m.index !== undefined) return [m.index, m.index + m[0].length];
  } catch {
    /* bad pattern — fall through */
  }
  return null;
}

export function SourceViewer({
  text,
  activeQuote,
  title,
  onClose,
}: {
  text: string;
  activeQuote: string;
  title: string;
  onClose: () => void;
}) {
  const markRef = useRef<HTMLElement>(null);

  useEffect(() => {
    markRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [activeQuote]);

  const range = findRange(text, activeQuote);

  return (
    <div className="rounded-2xl border border-corgi-100 bg-white">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3">
        <p className="text-sm font-bold">
          📜 {title} <span className="font-normal text-gray-400">— cited passage highlighted</span>
        </p>
        <button
          type="button"
          onClick={onClose}
          className="text-sm font-medium text-gray-400 hover:text-ink"
        >
          Close ✕
        </button>
      </div>
      <pre className="max-h-80 overflow-y-auto whitespace-pre-wrap p-5 font-sans text-xs leading-relaxed text-gray-600">
        {range ? (
          <>
            {text.slice(0, range[0])}
            <mark ref={markRef} className="rounded bg-corgi-100 px-0.5 py-0.5 font-semibold text-ink">
              {text.slice(range[0], range[1])}
            </mark>
            {text.slice(range[1])}
          </>
        ) : (
          <>
            <span className="mb-2 block rounded-lg bg-orange-50 p-2 font-sans text-orange-700">
              Could not pin this quote to an exact passage — cited text: &ldquo;{activeQuote}&rdquo;
            </span>
            {text}
          </>
        )}
      </pre>
    </div>
  );
}
