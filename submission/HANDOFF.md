# HANDOFF — GIO AI Bounty Intelligence (updated 2 Dec 2026, ~19:05 WIB)

## State
- Competition: X Layer TapeOut Accelerate is **OPEN**. Deadline 7 Dec 2026 23:59 UTC = **8 Dec 2026 06:59 WIB** (provisional). Submission is through a Google Form (sign-in required, fields not seen yet).
- App: `web/`. It builds and runs. A local server was started on http://localhost:3100 (box-local only; it stops if the box restarts).
- Tests: vitest 12/12, Playwright 14/14 (desktop + mobile), Hardhat 8/8, deploy gas dry-run OK.
- Contract: `contracts/contracts/GioBountyRegistry.sol`, **not deployed**. Testnet dev key is in `contracts/.env` (address `0x07B80a21008DE3569643b19D0d9E1edC732F635F`, testnet only, unfunded).
- Public repo: https://github.com/profit44/gio-ai-bounty-intelligence (branch `main`).
- Live app (Vercel production): https://gio-ai-bounty-intelligence.vercel.app (deployment `dpl_HjhSWyNN5iwCZvS3P5zjiUwuKzRT`).
- Docs: everything is in `submission/`. Screenshots are in `submission/screenshots/`. A raw silent video and the FINAL narrated demo video (GIO_DEMO_FINAL.mp4, 2:10, 1080p, EN voiceover + subtitles) are in `submission/video/`. Public URL: https://github.com/profit44/gio-ai-bounty-intelligence/releases/download/v1.0-demo/GIO_DEMO_FINAL.mp4
- ZIP: `/workspace/GIO_AI_BOUNTY_INTELLIGENCE.zip` (no node_modules, .git, .next, .env or research).

## Next steps (in order)
1. ~~Public hosting~~ done: https://gio-ai-bounty-intelligence.vercel.app. Optional: install the Vercel GitHub app on account `profit44` and link this project so pushes to `main` auto-redeploy (not done — integration was not installed).
2. ~~GitHub repo~~ done: https://github.com/profit44/gio-ai-bounty-intelligence
3. Optional: fund the testnet address from the faucet, deploy the registry, and set `GIO_REGISTRY_TESTNET`. Or, with approval, deploy on mainnet (~0.00003 OKB). **Do not deploy the contract until the faucet claim is done and approved.**
4. DONE: final video produced and hosted as a GitHub release asset: https://github.com/profit44/gio-ai-bounty-intelligence/releases/download/v1.0-demo/GIO_DEMO_FINAL.mp4 . User action left: paste this link (or upload to YouTube/Drive) into the form.
5. Open the Google Form with the owner's account, fill it from PROJECT_DESCRIPTION.md, get the owner's FINAL approval, then submit and save the proof.

## Restart commands
```bash
cd /workspace/gio-bounty-intel/web && npm run build && npx next start -p 3100
npx vitest run && npx playwright test
cd ../contracts && npx hardhat test
```


## Update (video + contract status)
- Final demo video: https://github.com/profit44/gio-ai-bounty-intelligence/releases/download/v1.0-demo/GIO_DEMO_FINAL.mp4 (2:10, 1080p, local Piper TTS voiceover, burned-in subtitles; no registry-deployed claim).
- GioBountyRegistry is NOT deployed. Testnet dev address 0x07B80a21008DE3569643b19D0d9E1edC732F635F had balance 0 on X Layer testnet (1952) when checked 2 Dec 2026; claim faucet OKB (https://web3.okx.com/xlayer/faucet) to it, then run 'npx hardhat run scripts/deploy.js --network xlayerTestnet' in contracts/, set Vercel env GIO_REGISTRY_TESTNET and redeploy. Estimated gas ≈ 0.0000234 OKB.
- User actions still open: Google Form submission, hackathon registration, payout/payment account (not touched by the agent).
