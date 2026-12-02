# Technology stack
| Layer | Choice | Why |
|---|---|---|
| Front-end | Next.js 15 (App Router), React 19, TypeScript 5.9, Recharts | One deployable app with server routes, so keys never reach the browser |
| Chain access | viem 2 (`defineChain` X Layer 196 / 1952, multicall3, `fallback` RPC) | Official X Layer docs show viem chain config; EVM-equivalent OP Stack |
| Validation | zod | Strict API input validation |
| Contracts | Solidity 0.8.24, Hardhat 2 + toolbox (ethers v6, chai) | X Layer docs provide Hardhat deploy/verify guides |
| Tests | Vitest (unit), Playwright (desktop 1440×900 + Pixel 7 mobile), Hardhat tests | Covers logic, UI, API and contract |
| Data sources | Devpost public API, Superteam Earn public API, GitHub Search API, official X Layer page (curated) | Official, public, no scraping behind logins |
| Optional AI | Any OpenAI-compatible endpoint via `LLM_API_URL` / `LLM_API_KEY` / `LLM_MODEL` | Narrative only; the scoring is deterministic and explainable |
