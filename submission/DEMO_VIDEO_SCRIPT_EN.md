# GIO AI Bounty Intelligence — Final demo video script (EN)

Final video: `submission/video/GIO_DEMO_FINAL.mp4` (1080p, ~2:10, English voiceover synthesized locally with Piper `en_US-lessac-medium`, burned-in subtitles from `demo_subtitles_en.srt`).
Recorded from the LIVE app https://gio-ai-bounty-intelligence.vercel.app with Playwright (`web/tests/record-final.mjs`).

Honesty rules for this video: only real X Layer mainnet reads and real transaction decoding are shown. The GioBountyRegistry contract is **not deployed** and is **not claimed** in the video. Demo data is labelled DEMO on screen.

| Scene | Visual | Narration |
|---|---|---|
| Title card (4 s) | Title card | (silent) |
| S1 | Demo mode ON (clearly labelled DEMO listings: fake/expired/deposit-required examples) | "Every week, builders waste hours on bounties that are fake, expired, or quietly require a deposit. And when a sponsor says "we paid", nobody checks." |
| S2 | Demo OFF, live Dashboard + AI recommendation | "Meet GIO AI Bounty Intelligence. It finds opportunities from official public sources, verifies the reward, flags scams, and gives you one recommendation, or tells you honestly that nothing qualifies. This is the live app, running on Vercel." |
| S3 | Dashboard charts, deadlines, data sources | "The data is live: Devpost hackathons, Superteam Earn bounties and GitHub bounty issues, plus the official X Layer page. Each listing is scored out of 100 for verification, profitability, safety and feasibility." |
| S4 | Discover → search "X Layer" → detail modal | "Open any listing to see why. Verification checks, expected value per hour, an estimated win probability, and every risk flag." |
| S5 | Verify & Scam Check → DEMO scam example → critical flags | "Paste anything suspicious. This clearly labelled demo example uses a lookalike OKX domain, asks for a fee, and says connect your wallet to claim. GIO rates it critical, and shows the exact words that triggered each flag." |
| S6 | X Layer · TapeOut tab: live chain 196 reads, verify processor 0 / circuit #1 | "Now the on-chain part. GIO reads X Layer mainnet live, chain 196, and queries the TapeOut processor factory. It can verify a project's claim: is the processor from the official factory, does the circuit exist, is its container open, and is its DeWEB site live." |
| S7 | Reward Tracker: sample real USD₮0 transfer + wallet read | "For payouts, paste a transaction hash. GIO decodes the receipt straight from X Layer: token, amount, sender, recipient, and confirmations. This sample is a real transfer, used only as an example. It is not a bounty payout." |
| S8 | Mobile (Pixel 7 viewport), Bahasa Indonesia toggle | "GIO works in English and Bahasa Indonesia, on desktop and on mobile. The proposed model is free discovery for hunters, paid alerts for power users, and a verification service for organizers." |
| S9 | Closing card | "GIO. Find opportunities. Verify rewards. Execute smarter. Built on X Layer and TapeOut. The source code is open on GitHub." |

Re-render: `node web/tests/record-final.mjs` (needs `scenes.json` timings + Piper audio) — see HANDOFF.md.
