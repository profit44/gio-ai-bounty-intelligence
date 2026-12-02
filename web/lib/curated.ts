import type { Opportunity } from "./types";

/** Entries copied by hand from official pages. lastVerified = date the page was re-read. */
export const CURATED: (Omit<Opportunity, "fetchedAt"> & { lastVerified: string })[] = [
  {
    id: "official:xlayer-tapeout-accelerate",
    title: "X Layer TapeOut Accelerate (Build X Hackathon)",
    source: "official",
    sourceUrl: "https://web3.okx.com/xlayer/build-x-series",
    organizer: "X Layer (OKX) × TapeOut",
    organizerVerified: true,
    kind: "hackathon",
    rewardText: "100,000 USDT pool — 1×20,000 · 5×10,000 · 5×6,000 USDT (paid in stages after eligibility checks)",
    rewardUSD: 100000,
    rewardToken: "USDT",
    prizeCount: 11,
    deadline: "2026-12-07T23:59:00.000Z",
    deadlinePrecision: "exact",
    status: "open",
    participants: null,
    requirements: [
      "Build within the TapeOut ecosystem using TapeOut circuits, contracts or onchain data on X Layer (or run on X Layer DeWEB)",
      "Description: product, target users & reach, revenue model, why users pay and stay",
      "Apps/tools: access link + which TapeOut features are used",
      "Demo video (recommended ≤ 3 min)",
      "Submit via the official Google Form; deadline marked provisional by the organizer",
    ],
    capitalRequired: false,
    description: "Official page states the 7 Dec 2026 23:59 UTC deadline is provisional. Individuals 18+ eligible; Restricted Persons under X Layer ToS excluded.",
    tags: ["x-layer", "tapeout", "web3", "usdt"],
    isDemo: false,
    lastVerified: "2026-12-02",
  },
];
