export type BadgeData = {
  company: string;
  coverages: string[];
  month: string; // "01".."12"
  year: string; // "2026"
};

export const COVERAGE_OPTIONS = ["D&O", "E&O", "Cyber", "GL", "AI Liability"];

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function encodeBadge(data: BadgeData): string {
  const json = JSON.stringify(data);
  // base64url, unicode-safe
  const b64 =
    typeof window === "undefined"
      ? Buffer.from(json, "utf-8").toString("base64")
      : btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeBadge(d: string): BadgeData | null {
  try {
    const b64 = d.replace(/-/g, "+").replace(/_/g, "/");
    const json =
      typeof window === "undefined"
        ? Buffer.from(b64, "base64").toString("utf-8")
        : decodeURIComponent(escape(atob(b64)));
    const parsed = JSON.parse(json);
    if (
      typeof parsed.company !== "string" ||
      !Array.isArray(parsed.coverages) ||
      typeof parsed.month !== "string" ||
      typeof parsed.year !== "string"
    ) {
      return null;
    }
    return parsed as BadgeData;
  } catch {
    return null;
  }
}

export function activeSince(data: BadgeData): string {
  const idx = parseInt(data.month, 10) - 1;
  return `${MONTHS[idx] ?? data.month} ${data.year}`;
}

export function badgeSvg(data: BadgeData): string {
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="96" viewBox="0 0 320 96">
  <rect x="1" y="1" width="318" height="94" rx="16" fill="#ffffff" stroke="#e5e7eb" stroke-width="2"/>
  <circle cx="40" cy="48" r="18" fill="#FF5A1F"/>
  <path d="M32 48 l6 6 l11 -12" stroke="#ffffff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="70" y="38" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="700" fill="#111111">${esc(data.company)}</text>
  <text x="70" y="57" font-family="Inter, system-ui, sans-serif" font-size="11" fill="#6b7280">Coverage verified via Corgi 🐕</text>
  <text x="70" y="76" font-family="Inter, system-ui, sans-serif" font-size="10" fill="#9ca3af">${esc(data.coverages.join(" · "))} · since ${esc(activeSince(data))}</text>
</svg>`;
}
