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
Put the public URL into `README.md`, `submission/PROJECT_DESCRIPTION.md` (access link), and `submission/SUBMISSION_CHECKLIST.md`, then commit and push.
