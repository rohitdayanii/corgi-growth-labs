export type Stage = "Pre-seed" | "Seed" | "Series A" | "Series B+";

export type PolicyResult = {
  plainEnglishSummary: string;
  coverages: { type: string; limit: string; limitUSD: number | null; verdict: "ok" | "low" | "missing" }[];
  gaps: { title: string; why_it_matters: string; severity: "high" | "medium" | "low" }[];
  redFlags: { plain: string; quote: string }[];
  stageBenchmark: string;
  brokerEmail: { subject: string; body: string };
  overallGrade: string;
};

export type ContractResult = {
  requirements: {
    coverageType: string;
    requiredLimit: string;
    requiredUSD: number | null;
    exactQuoteFromContract: string;
  }[];
  missingCommon: string[];
  deadline_or_conditions: string;
  checklist: string[];
  negotiationEmail: { subject: string; body: string };
};

export type ScanResult = {
  exposures: { name: string; scenario: string; severity: "high" | "medium" | "low" }[];
  whyEOWontCover: string;
  recommendedCoverage: string;
  riskScore: number;
};

export type CrosswalkResult = {
  rows: {
    requirement: string;
    requiredLimit: string;
    requiredUSD: number | null;
    yourCoverage: string;
    yourLimit: string;
    yourUSD: number | null;
    status: "met" | "short" | "missing" | "unclear";
    note: string;
  }[];
  conflicts: string[];
  bottomLine: string;
};

export type StackResult = {
  policyName: string;
  carrier: string;
  coverages: {
    type: string;
    category: "D&O" | "E&O" | "Cyber" | "GL" | "EPL" | "AI Liability" | "Other";
    limit: string;
    limitUSD: number | null;
  }[];
  aiCarveOut: boolean;
  keyExclusions: string[];
};
