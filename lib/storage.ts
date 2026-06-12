// Tool results live in the visitor's browser only (localStorage) so the tools
// can hand results to each other. Nothing ever touches a server.
import type { ContractResult, PolicyResult, Stage } from "./types";

export type SavedPolicy = { result: PolicyResult; sourceText: string; stage: Stage; savedAt: number };
export type SavedContract = { result: ContractResult; sourceText: string; savedAt: number };

const POLICY_KEY = "cgl:policy";
const CONTRACT_KEY = "cgl:contract";

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable — non-fatal
  }
}

function load<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export const savePolicy = (v: Omit<SavedPolicy, "savedAt">) => save(POLICY_KEY, { ...v, savedAt: Date.now() });
export const loadPolicy = () => load<SavedPolicy>(POLICY_KEY);
export const saveContract = (v: Omit<SavedContract, "savedAt">) => save(CONTRACT_KEY, { ...v, savedAt: Date.now() });
export const loadContract = () => load<SavedContract>(CONTRACT_KEY);

export function ago(ts: number): string {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
}
