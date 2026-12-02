# GIO AI Bounty Intelligence
> Find Opportunities. Verify Rewards. Execute Smarter. — built on **X Layer × TapeOut** for the X Layer TapeOut Accelerate hackathon.

**Repository:** https://github.com/profit44/gio-ai-bounty-intelligence  
**Live app:** https://gio-ai-bounty-intelligence.vercel.app

GIO finds paid opportunities from official sources (Devpost, Superteam Earn, GitHub 💎 Bounty issues, and hand-verified official pages). For each one it verifies the prize, deadline, organizer and requirements, flags scams with explainable rules, computes expected dollars per hour, and recommends **one** best opportunity, or says *NO QUALIFYING OPPORTUNITY*. On X Layer mainnet it verifies TapeOut circuit claims (factory → processor → circuit NFT → ERC-6551 container → DeWEB status) and sponsor payouts (decoded USDT / USD₮0 / USDG transfers).

**Demo video:** https://github.com/profit44/gio-ai-bounty-intelligence/releases/download/v1.0-demo/GIO_DEMO_FINAL.mp4

## Features
1. AI Bounty Discovery (live public APIs plus curated official pages)
2. Reward Verification (6 checks)
3. Scam Detector (seed-phrase, deposit, token purchase, connect-to-claim, guarantee, urgency, DM, referral, lookalike/punycode/shortener domains)
4. Profitability Scoring (EV = average prize × win probability ÷ hours)
5. X Layer Integration (viem, chain 196 and 1952, live reads of the TapeOut contracts)
6. On-chain Reward Tracker (tx receipt decoding, wallet balances, transfers)
7. AI Recommendation (V2 gate plus score ≥ 75; optional LLM narrative, server-side)
8. Dashboard (KPIs, charts, deadlines, source health), dark UI, EN/ID, mobile
9. Demo Mode (fictional data, always labelled DEMO)

## Quick start
```bash
cd web
cp .env.example .env.local      # optional keys; works without any
npm install
npm run build && npm start      # http://localhost:3000
# tests
npx vitest run
npx playwright install chromium && BASE_URL=http://localhost:3000 npx playwright test
cd ../contracts && npm install && npx hardhat test
```
See [INSTALL.md](INSTALL.md) for details, and `submission/` for every hackathon document.

## Layout
```
web/         Next.js app (UI + API routes)  · lib/ (chain, tapeout, rewards, sources, scoring, demo, i18n)
contracts/   Hardhat · GioBountyRegistry.sol · tests · deploy/estimate scripts
submission/  description, problem, architecture, stack, X Layer integration, competitors, video script/SRT/ID narration/storyboard,
             screenshots/, video/, testing report, repo prep, checklist, competition verification
HANDOFF.md   current state and next steps
```
## Honest status
Public repository: https://github.com/profit44/gio-ai-bounty-intelligence. **Live app:** https://gio-ai-bounty-intelligence.vercel.app. Read-only on-chain integration is live and tested. The registry contract is tested but **not deployed**. See `submission/TESTING_REPORT.md`.

Licence: MIT. TapeOut addresses and selectors come from TapeKit (MIT).
