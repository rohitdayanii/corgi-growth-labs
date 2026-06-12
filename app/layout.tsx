import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Corgi Growth Labs — Free tools for founders who hate insurance paperwork",
  description:
    "Six free tools: decode your policy, parse contract insurance requirements, cross-check policy vs contract, scan your AI liability exposure, map your insurance stack, and generate an insured badge. No signup, nothing stored.",
};

const tools = [
  { href: "/policy-decoder", label: "Decoder" },
  { href: "/contract-parser", label: "Contracts" },
  { href: "/compliance-check", label: "Gap Check" },
  { href: "/ai-liability-scan", label: "AI Scan" },
  { href: "/stack", label: "Stack" },
  { href: "/badge", label: "Badge" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-screen flex-col font-sans">
        <header className="print-hide sticky top-0 z-20 border-b border-gray-100 bg-white/90 backdrop-blur">
          <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <span aria-hidden>🐕</span> Corgi Growth Labs
            </Link>
            <div className="hidden items-center gap-5 text-sm font-medium text-gray-600 md:flex">
              {tools.map((t) => (
                <Link key={t.href} href={t.href} className="hover:text-ink">
                  {t.label}
                </Link>
              ))}
            </div>
            <a
              href="https://corgi.insure"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-corgi-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-corgi-600"
            >
              Get covered
            </a>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="print-hide border-t border-gray-100 bg-gray-50">
          <div className="mx-auto max-w-6xl px-4 py-8 text-center text-sm text-gray-500 sm:px-6">
            <p>
              Concept built by{" "}
              <a
                href="https://rohitday.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink underline decoration-corgi-500 underline-offset-2"
              >
                Rohit Dayani
              </a>{" "}
              (rohitday.com). Not affiliated with Corgi Insurance. No data is stored.
            </p>
            <p className="mt-2 text-xs text-gray-400">
              All processing is in-memory per request; tool results stay in your browser only.{" "}
              <Link href="/methodology" className="underline hover:text-ink">
                How the analysis works
              </Link>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
