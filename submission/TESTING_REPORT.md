# Testing report — 2 Dec 2026, run on the box (Node 24.22, Chromium headless 159)

## ✅ Passed (actually executed)
| # | Test | Command | Result |
|---|---|---|---|
| 1 | Build | `cd web && npm run build` | Compiled; type-check passed; 11 routes |
| 2 | Runtime | `npm start -p 3100`, then `GET /api/health` | `{"ok":true}` |
| 3 | Unit (scoring, scam rules, parsers, demo labelling) | `cd web && npx vitest run` | **12/12 passed** |
| 4 | UI end-to-end (desktop 1440×900) | `npx playwright test --project=desktop` | **7/7 passed**: dashboard, discover+detail, EN→ID, demo labels, scam detector, X Layer/TapeOut, reward tracker; no console errors |
| 5 | Mobile responsiveness (Pixel 7) | `npx playwright test --project=mobile` | **7/7 passed**, including a no-horizontal-overflow assertion on the dashboard |
| 6 | API (manual curl against the live server) | see below | All passed |
| 7 | Smart contract | `cd contracts && npx hardhat test` | **8/8 passed** (roles, validation, history, payout dedup, ownership, no-ETH) |
| 8 | Deploy dry-run | `node contracts/scripts/estimate.js` | `eth_estimateGas` OK on X Layer testnet and mainnet: 1,169,545 gas (≈0.0000234 OKB at 0.02 gwei). **No tx sent** |
| 9 | Security headers | `curl -I /` | nosniff, X-Frame-Options DENY and Referrer-Policy present; x-powered-by off |

API checks run: `/api/opportunities` (58 live items from 4 sources), `?demo=1` (5 DEMO items; scams rated critical, not recommended), `/api/xlayer` (chainId 196, testnet 1952, 474 TapeOut processors), `/api/tapeout/verify?processor=0&circuit=1` → verified / `1.2.0.tape`, nonexistent circuit → partial, non-TapeOut address → not-found, bad input → 400, `/api/rewards/tx` on a real USD₮0 transfer → success + decoded amount, bad hash → 400, `/api/rewards/address` → balances + transfers, `/api/analyze` scam text → risk 100 critical.

## ❌ Failed / found and fixed during testing
- TypeScript 7 is incompatible with Next 15 (build failed) → pinned to TypeScript 5.9.
- The rate limiter shared one budget across all endpoints → changed to a per-endpoint budget.
- Charts were captured mid-animation in screenshots → chart animation disabled.
- GitHub source errors were cached for 10 minutes → error results are now cached for 60 s only.
- **Open:** the GitHub Search API returns **HTTP 403** (unauthenticated rate limit) after repeated test runs. The app shows the error honestly and other sources keep working. Fix: set `GITHUB_TOKEN`.

## ⏳ Not tested
- Firefox and Safari (only Chromium was run).
- Long-running load or soak tests; behaviour under RPC outage beyond the built-in fallback.
- The LLM narrative path (`/api/explain` with a real key).
- Public hosting (not deployed).

## 🔑 Needs credentials
- `LLM_API_URL` / `LLM_API_KEY` / `LLM_MODEL` for the optional LLM narrative.
- `GITHUB_TOKEN` (optional) for a higher GitHub rate limit.
- OKX Onchain OS APIs: not used (they need API keys).

## 🙋 Needs user action
- Testnet OKB for the dev address `0x07B80a21008DE3569643b19D0d9E1edC732F635F` from https://web3.okx.com/xlayer/faucet (browser + wallet connect), then run `npx hardhat run scripts/deploy.js --network xlayerTestnet`.
- Approval and a funded wallet for any **mainnet** deploy, or for publishing on DeWEB / TapeOut (both spend OKB).
- Approval for public hosting (for example Vercel, which needs an account) to get the required access link.
- Final approval before submitting the Google Form (it needs Google sign-in).

## Security review (manual)
- No secrets in the client bundle; all env vars are server-only. `.env` files are git-ignored. The testnet dev key lives only in `contracts/.env` (mode 600), is never printed, and is excluded from the ZIP.
- Read-only chain access; the app has no signing code. The contract holds no funds, uses custom-error reverts and role checks, and has no external calls, so there is no reentrancy surface.
- Inputs are validated (zod and regex); every endpoint is rate-limited; outbound fetches go only to fixed hosts, with no user-controlled URLs fetched server-side (no SSRF).
- `npm audit --omit=dev`: postcss (via next, build-time only, processes our own CSS) and ws (via viem, WebSocket transport, not used). Fixing them needs major upgrades (Next 16). Accepted risk for the prototype; documented here.
- Contract: not audited by a third party.


## Live production tests (2 Dec 2026, ~19:02 WIB)
Target: https://gio-ai-bounty-intelligence.vercel.app (no auth; HTTP 200).
- `/`, `/api/health`, `/api/opportunities` (58 listings), `/api/xlayer` (chainId 196, 474 TapeOut processors), `/api/tapeout/verify?processor=0&circuit=1` → verified `1.2.0.tape`, `/api/rewards/sample` + `/api/rewards/tx` (real USD₮0 transfer, success), `/api/analyze` scam example → critical. All passed.
- Playwright against the live URL: **14/14 passed** (desktop 1440×900 + Pixel 7), including no-console-error and no-horizontal-overflow checks.
