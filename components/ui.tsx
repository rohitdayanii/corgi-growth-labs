"use client";

import Link from "next/link";
import { useState } from "react";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="print-hide rounded-full border border-gray-200 px-4 py-1.5 text-sm font-semibold transition hover:border-corgi-500 hover:text-corgi-600"
    >
      {copied ? "Copied ✓" : label}
    </button>
  );
}

export function PageHeader({
  emoji,
  title,
  subtitle,
}: {
  emoji: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-10 text-center">
      <div className="mb-3 text-4xl">{emoji}</div>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-2xl text-gray-600">{subtitle}</p>
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-gray-200 bg-white p-6 ${className}`}>{children}</div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="rounded-full bg-corgi-500 px-6 py-3 font-semibold text-white transition hover:bg-corgi-600 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

export function SampleButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-corgi-500 hover:text-corgi-600"
    >
      {label}
    </button>
  );
}

const verdictStyles: Record<string, { cls: string; icon: string; label: string }> = {
  ok: { cls: "bg-green-50 text-green-700 border-green-200", icon: "✓", label: "good" },
  met: { cls: "bg-green-50 text-green-700 border-green-200", icon: "✓", label: "covered" },
  low: { cls: "bg-orange-50 text-orange-700 border-orange-200", icon: "⚠", label: "too low" },
  short: { cls: "bg-orange-50 text-orange-700 border-orange-200", icon: "⚠", label: "short" },
  missing: { cls: "bg-red-50 text-red-700 border-red-200", icon: "✕", label: "missing" },
  high: { cls: "bg-red-50 text-red-700 border-red-200", icon: "🔴", label: "high" },
  medium: { cls: "bg-orange-50 text-orange-700 border-orange-200", icon: "🟠", label: "medium" },
  low_sev: { cls: "bg-gray-50 text-gray-600 border-gray-200", icon: "🟢", label: "low" },
  unclear: { cls: "bg-gray-50 text-gray-600 border-gray-200", icon: "?", label: "unclear" },
};

export function Chip({ value, kind = "verdict" }: { value: string; kind?: "verdict" | "severity" }) {
  const key = kind === "severity" && value === "low" ? "low_sev" : value;
  const v = verdictStyles[key] ?? { cls: "bg-gray-50 text-gray-700 border-gray-200", icon: "•", label: value };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${v.cls}`}>
      <span aria-hidden>{v.icon}</span> {v.label}
    </span>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      {message}
    </div>
  );
}

export function Skeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-label="Loading analysis">
      <div className="h-32 rounded-2xl bg-gray-100" />
      <div className="h-48 rounded-2xl bg-gray-100" />
      <div className="h-32 rounded-2xl bg-gray-100" />
    </div>
  );
}

export function CorgiCTA({ text }: { text: string }) {
  return (
    <a
      href="https://corgi.insure"
      target="_blank"
      rel="noopener noreferrer"
      className="mt-8 flex items-center justify-between gap-4 rounded-2xl bg-ink p-6 text-white transition hover:bg-black"
    >
      <div>
        <p className="text-lg font-bold">{text}</p>
        <p className="mt-1 text-sm text-gray-400">Quotes in minutes. Built for startups. 🐕</p>
      </div>
      <span className="shrink-0 rounded-full bg-corgi-500 px-5 py-2.5 font-semibold">Go →</span>
    </a>
  );
}

export function EmailCard({ title, email }: { title: string; email: { subject: string; body: string } }) {
  const [open, setOpen] = useState(false);
  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold">{title}</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="print-hide rounded-full border border-gray-200 px-4 py-1.5 text-sm font-semibold transition hover:border-corgi-500 hover:text-corgi-600"
          >
            {open ? "Hide" : "Read it"}
          </button>
          <CopyButton text={`Subject: ${email.subject}\n\n${email.body}`} label="Copy email" />
        </div>
      </div>
      {open && (
        <div className="mt-3">
          <p className="mb-2 text-sm font-semibold text-gray-700">Subject: {email.subject}</p>
          <p className="whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm text-gray-700">{email.body}</p>
        </div>
      )}
    </Card>
  );
}

export function PrintButton({ label = "Download report (PDF)" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print-hide rounded-full border border-gray-200 px-5 py-2.5 text-sm font-semibold transition hover:border-corgi-500 hover:text-corgi-600"
    >
      🖨 {label}
    </button>
  );
}

export function BackLink() {
  return (
    <Link href="/" className="mb-8 inline-block text-sm font-medium text-gray-500 hover:text-ink">
      ← All tools
    </Link>
  );
}
