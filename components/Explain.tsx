"use client";

import { Fragment } from "react";
import { GLOSSARY, GLOSSARY_TERMS } from "@/lib/glossary";

// Wraps any insurance term in a dotted-underline pill. Hover (desktop) or
// tap/focus (mobile) shows a plain-English meaning. Pure CSS, no JS state.
export function Term({ term, children }: { term: string; children?: React.ReactNode }) {
  const def = GLOSSARY[term] ?? GLOSSARY[matchKey(term) ?? ""];
  if (!def) return <>{children ?? term}</>;
  return (
    <span
      tabIndex={0}
      role="button"
      aria-label={`${term}: ${def}`}
      className="group/term relative inline cursor-help underline decoration-corgi-400 decoration-dotted underline-offset-2 outline-none"
    >
      {children ?? term}
      <span className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 hidden w-56 -translate-x-1/2 rounded-xl bg-ink p-2.5 text-left text-xs font-normal leading-snug text-white shadow-lg group-hover/term:block group-focus-within/term:block">
        <span className="font-bold text-corgi-100">{term}</span>
        <span className="mt-0.5 block normal-case text-gray-200">{def}</span>
      </span>
    </span>
  );
}

function matchKey(s: string): string | null {
  const lower = s.toLowerCase();
  return GLOSSARY_TERMS.find((t) => t.toLowerCase() === lower) ?? null;
}

// Auto-detects glossary terms anywhere in a string and makes them explainable.
export function Explain({ children }: { children: string | undefined | null }) {
  const text = children ?? "";
  if (!text) return null;

  const escaped = GLOSSARY_TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  // Word-ish boundaries; allow & and - inside terms (D&O, carve-out).
  const re = new RegExp(`(?<![\\w&-])(${escaped.join("|")})(?![\\w-])`, "gi");

  const nodes: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) nodes.push(<Fragment key={key++}>{text.slice(last, m.index)}</Fragment>);
    nodes.push(<Term key={key++} term={m[0]} />);
    last = m.index + m[0].length;
  }
  if (last < text.length) nodes.push(<Fragment key={key++}>{text.slice(last)}</Fragment>);
  return <>{nodes}</>;
}
