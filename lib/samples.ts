export const SAMPLE_POLICY = `ACME MUTUAL INSURANCE COMPANY
TECHNOLOGY BUSINESS OWNERS POLICY — DECLARATIONS
Policy Number: TBP-2025-118842
Named Insured: Nimbus Analytics, Inc. (Delaware C-Corp)
Policy Period: 03/01/2025 to 03/01/2026

COVERAGE SCHEDULE
A. Directors & Officers Liability: $500,000 aggregate limit, $10,000 retention. Side A, B and C coverage included.
B. Errors & Omissions / Professional Liability: $1,000,000 per claim / $1,000,000 aggregate, $5,000 retention. Covers negligent acts, errors or omissions in the performance of technology services as defined in Section IV.
C. Commercial General Liability: $1,000,000 per occurrence / $2,000,000 aggregate.
D. Cyber Liability: NOT INCLUDED. See optional endorsement CY-204 (declined by insured).
E. Employment Practices Liability: $250,000 aggregate, $15,000 retention.

SECTION IV — DEFINITIONS
"Technology services" means software development, software-as-a-service hosting, and related consulting performed by the Named Insured for a fee.

SECTION VII — EXCLUSIONS (E&O)
This policy does not apply to any claim:
7.1 arising out of bodily injury or property damage;
7.2 arising out of any actual or alleged unauthorized access to, or disclosure of, personally identifiable information, except as provided under an applicable Cyber endorsement;
7.3 based upon or arising out of any output, recommendation, decision, or content generated in whole or in part by artificial intelligence, machine learning models, or automated decision systems, whether or not supervised by a natural person;
7.4 arising out of contractual liability assumed by the insured, except liability the insured would have absent the contract;
7.5 arising out of prior acts before the retroactive date of 03/01/2024;
7.6 brought by one insured against another insured.

SECTION IX — CONDITIONS
9.2 Claims must be reported within 30 days of the insured first becoming aware.
9.4 Defense costs are inside the limit of liability and reduce the available limit.`;

export const SAMPLE_CONTRACT = `MASTER SERVICES AGREEMENT — EXCERPT
Between: Meridian Health Systems, LLC ("Customer") and Vendor.

12. INSURANCE.
12.1 During the Term and for two (2) years thereafter, Vendor shall maintain, at its sole expense: (a) Commercial General Liability insurance with limits of not less than $2,000,000 per occurrence and $4,000,000 in the aggregate; (b) Technology Errors & Omissions insurance, including coverage for failure of Vendor's products or services and acts, errors and omissions arising from artificial intelligence functionality, with limits of not less than $5,000,000 per claim; (c) Cyber Liability insurance, including network security, privacy liability, and breach response costs, with limits of not less than $5,000,000 per claim; (d) Workers' Compensation insurance as required by applicable law and Employer's Liability with limits of $1,000,000 per accident; and (e) Umbrella/Excess Liability of $5,000,000 over the underlying CGL and Employer's Liability.
12.2 All policies (other than Workers' Compensation and E&O) shall name Customer, its affiliates, and their respective officers, directors and employees as additional insureds on a primary and non-contributory basis.
12.3 Vendor shall provide certificates of insurance evidencing the foregoing within ten (10) business days of the Effective Date and upon each renewal. Vendor shall provide thirty (30) days' prior written notice of cancellation or material reduction in coverage.
12.4 Vendor's E&O and Cyber policies shall include a waiver of subrogation in favor of Customer and shall have a retroactive date no later than the Effective Date.

13. LIMITATION OF LIABILITY. Except for breaches of Section 9 (Data Protection), each party's aggregate liability shall not exceed the fees paid in the twelve (12) months preceding the claim.`;

export const SAMPLE_AI_PRODUCT = `We build SupportPilot, an AI customer support agent for mid-market e-commerce brands. It connects to the merchant's order system and answers customer emails and chats end-to-end: it can issue refunds up to $200, change shipping addresses, cancel orders, and offer discount codes without human review. It reads customer order history and payment metadata (last 4 digits, billing zip) to verify identity. Responses are fully automated for about 70% of tickets; the rest are drafted for human agents. We also auto-generate public FAQ pages from resolved tickets.`;

export const SAMPLE_STACK: { name: string; text: string }[] = [
  {
    name: "D&O policy",
    text: `STERLING SPECIALTY INSURANCE — DIRECTORS & OFFICERS LIABILITY POLICY
Named Insured: Nimbus Analytics, Inc.
Policy Period: 03/01/2025 to 03/01/2026
Limit of Liability: $1,000,000 in the aggregate, including Side A, B and C coverage. Retention: $10,000 (Side B/C).
Endorsement EPL-1: Employment Practices Liability sublimit of $250,000 aggregate.
Exclusions: claims arising from prior acts before 03/01/2024; insured vs. insured claims; fines and penalties.`,
  },
  {
    name: "Tech E&O + Cyber policy",
    text: `ACME MUTUAL INSURANCE — TECHNOLOGY ERRORS & OMISSIONS POLICY
Named Insured: Nimbus Analytics, Inc.
Coverage A — Technology E&O: $1,000,000 per claim / $1,000,000 aggregate. Retention $5,000.
Coverage B — Cyber Liability (Endorsement CY-204): $1,000,000 per claim, including network security, privacy liability and breach response costs.
Exclusion 4.2: This policy does not apply to any claim based upon or arising out of any output, recommendation, or content generated in whole or in part by artificial intelligence or machine learning models.
Exclusion 4.5: bodily injury or property damage. Defense costs are inside the limit.`,
  },
  {
    name: "General Liability policy",
    text: `HARBOR INSURANCE GROUP — COMMERCIAL GENERAL LIABILITY
Named Insured: Nimbus Analytics, Inc.
Coverage: $1,000,000 per occurrence / $2,000,000 general aggregate. Premises and operations, products and completed operations, personal and advertising injury.
Exclusions: professional services; cyber incidents; employment practices.`,
  },
];

export const SAMPLE_AI_FLAGS = {
  outputsShown: true,
  agentActions: true,
  handlesPII: true,
  generatesCode: false,
  customerDecisions: true,
};
