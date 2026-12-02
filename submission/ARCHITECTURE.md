# Solution architecture

```
 Browser (Next.js React UI, EN/ID, dark, responsive; no keys, no wallet)
   │  fetch /api/*
   ▼
 Next.js server routes (Node) ── in-memory cache + per-endpoint rate limit + zod validation
   ├─ /api/opportunities ─► sources.ts ─► Devpost API · Superteam Earn API · GitHub Search API · curated official pages
   │                         └► scoring.ts (verification checks · scam detector · profitability · V2 gate · recommendation)
   ├─ /api/analyze        ─► scoring.analyzeCustom (pasted listing text + URL)
   ├─ /api/explain        ─► llm.ts (optional OpenAI-compatible LLM, key server-side, facts-only prompt)
   ├─ /api/xlayer         ─► viem public client → X Layer mainnet (196) + testnet (1952) RPC
   │                         └► tapeout.ts: factory.cpuCount/cpuAt → processor.name
   ├─ /api/tapeout/verify ─► factory.isCPU → processor.ownerOf → opener.accountOf/isOpened → binding.isContainerLive
   ├─ /api/rewards/tx     ─► getTransaction + getTransactionReceipt → decode ERC-20 Transfer logs (USDT / USD₮0 / USDG)
   ├─ /api/rewards/address► balances (OKB + stablecoins) + Transfer log scan in 100-block chunks (RPC limit)
   └─ /api/rewards/sample ─► latest real USD₮0 transfer (labelled as sample input, not a payout)

 contracts/ (Hardhat) ── GioBountyRegistry.sol: verifier attestations (score, risk, verdict, listingHash, sourceUrl)
                         + anyone-can-link payout tx hashes (dedup per chainId+txHash); no funds, no payable functions
```

## Data flow for one recommendation
1. Sources are fetched server-side and cached for 10 minutes (errors are cached for 60 s and shown in the "Data sources" card).
2. Each listing is normalised into an `Opportunity` record: reward in USD only for USD or stablecoin amounts, plus deadline precision and participant kind.
3. `analyze()` runs six checks, adds up scam-flag weights into a risk score (0–100), estimates hours from kind and difficulty, and estimates win probability from the prize count and the field size. Score = verification (30) + profitability (35) + safety (20) + feasibility (15).
4. The V2 gate requires all of: open status, a future deadline, a clear USD prize, no capital needed, and risk under 35. Only gated items scoring 75 or more can be recommended; if none qualify, the result is "NO QUALIFYING OPPORTUNITY".

## Security design
- No private keys in the app. The app never signs or sends transactions; all chain access is read-only.
- Secrets (`GITHUB_TOKEN`, `LLM_API_KEY`) are server env vars only (no `NEXT_PUBLIC_`).
- Input validated with zod and regex (hash, address, numbers). Every endpoint has its own rate limit.
- Security headers: `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy and Permissions-Policy; the `x-powered-by` header is turned off.
- External links use `rel="noreferrer noopener"`.
