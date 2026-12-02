# Installation
Requirements: Node.js ≥ 20 (tested on 24.22), npm, internet access to the X Layer RPC and the source APIs.

## Web app
```bash
cd web
npm install
cp .env.example .env.local   # all optional
npm run build
npm start                    # PORT 3000 (or: npx next start -p 3100)
```
Environment variables (server-only): `XLAYER_RPC`, `XLAYER_TESTNET_RPC`, `GITHUB_TOKEN`, `LLM_API_URL`, `LLM_API_KEY`, `LLM_MODEL`, `GIO_REGISTRY_TESTNET`, `GIO_REGISTRY_MAINNET`.

## Contracts
```bash
cd contracts
npm install
npx hardhat test
cp .env.example .env         # DEPLOYER_PRIVATE_KEY = a fresh testnet-only key
node scripts/estimate.js     # gas dry-run, sends nothing
npx hardhat run scripts/deploy.js --network xlayerTestnet   # needs testnet OKB (faucet)
```
Then put the deployed address into `web/.env.local` as `GIO_REGISTRY_TESTNET`. The mainnet deploy is refused unless `ALLOW_MAINNET_DEPLOY=yes` (it spends real OKB, so get approval first).

## Hosting (needs approval)
Any Node host works, for example Vercel (import the `web/` folder) or Render, or a VPS running `npm start` behind HTTPS. No database needed.
