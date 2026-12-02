# Vercel deploy prep (not deployed yet)

Repository: https://github.com/profit44/gio-ai-bounty-intelligence

The Next.js app lives in the `web/` folder, not the repo root.

## Project settings
| Setting | Value |
|---|---|
| Framework | Next.js (auto-detected) |
| Root Directory | `web` |
| Install Command | `npm install` (default) |
| Build Command | `npm run build` (runs `next build`) |
| Output | `.next` (default for Next.js) |
| Node.js | 20.x or 22.x (24 works locally; Vercel typically 20/22) |

`web/vercel.json` only pins the framework. Security headers already come from `web/next.config.mjs`.

## Environment variables (all **optional**, all **server-only**)
Do **not** prefix these with `NEXT_PUBLIC_`. None are required for a working demo (public X Layer RPC and public listing APIs work without keys).

| Name | Purpose | Required? |
|---|---|---|
| `XLAYER_RPC` | X Layer mainnet RPC (default `https://rpc.xlayer.tech`) | No |
| `XLAYER_TESTNET_RPC` | X Layer testnet RPC (default `https://testrpc.xlayer.tech`) | No |
| `GITHUB_TOKEN` | Raises the GitHub Search API rate limit (read-only, no scopes needed) | No, recommended if GitHub 403 appears |
| `LLM_API_URL` | OpenAI-compatible base URL for the optional narrative | No |
| `LLM_API_KEY` | Server-side LLM key (never expose to the browser) | No |
| `LLM_MODEL` | Model name for the optional narrative | No |
| `GIO_REGISTRY_TESTNET` | Address of GioBountyRegistry on chain 1952, once deployed | No (contract not deployed yet) |
| `GIO_REGISTRY_MAINNET` | Address of GioBountyRegistry on chain 196, once deployed | No (do not set until a real mainnet deploy) |

## After the first deploy
Public URL is already in README.md, PROJECT_DESCRIPTION.md, and SUBMISSION_CHECKLIST.md.

## Production (deployed 2 Dec 2026, ~19:01 WIB)
- Project: `gio-ai-bounty-intelligence` (id `prj_K6JfdlWyFp2uSz5ilkPPmz4xlC1R`) on team `profit44`
- Production URL: https://gio-ai-bounty-intelligence.vercel.app
- Also: https://gio-ai-bounty-intelligence-profit44.vercel.app
- Deployment id: `dpl_HjhSWyNN5iwCZvS3P5zjiUwuKzRT` (target: production, ready)
- Deployment protection / Vercel Authentication: off (public HTTP 200 without login)
- Env set (plain, all targets, no secrets): `XLAYER_RPC=https://rpc.xlayer.tech`, `XLAYER_TESTNET_RPC=https://testrpc.xlayer.tech`
- **Git auto-deploy not linked yet.** The Vercel account has no GitHub integration installed (`git_namespaces` was empty). To make pushes to `profit44/gio-ai-bounty-intelligence` redeploy: in the Vercel dashboard install the Vercel GitHub app for `profit44`, then link this project to that repo with root directory `web`. Until then, production updates are file/CLI deploys.

