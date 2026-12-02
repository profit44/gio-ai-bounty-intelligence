# Phase 1 — Competition verification (read 2 Dec 2026, ~18:00 WIB)

Official page: https://web3.okx.com/xlayer/build-x-series (fetched directly; current Build X round = **X Layer TapeOut Accelerate**).

| Item | Finding | Source |
|---|---|---|
| Event | X Layer TapeOut Accelerate (Build X series), organizer X Layer, prize sponsor TapeOut community | official page, T&C §1, §6 |
| Period | 16 Oct 2026 – 7 Dec 2026 23:59 UTC | official page |
| Status | **OPEN** (deadline in the future on 2 Dec 2026) | official page |
| Deadline | **7 Dec 2026 23:59 UTC = 8 Dec 2026 06:59 WIB**. Organizer calls it *provisional*; the event page will confirm the final date | official page FAQ, T&C §2 |
| Registration | No separate registration found; entries are submitted through a Google Form: https://forms.gle/EoDNbxQ65dev1wFd9. The form requires a Google sign-in, so its fields are **BELUM TERVERIFIKASI** | official page |
| Prizes | 100,000 USDT pool: 1st 1×20,000; 2nd 5×10,000; 3rd 5×6,000 USDT. Paid **in stages** after eligibility verification, with milestones agreed per team; winners need a self-custodial wallet; amounts are pre-tax | official page, T&C §6, §7, §11 |
| Judging | User value & commercial potential; Innovation; Ecosystem integration (TapeOut / DeWEB, FabX, TapeCode, TapeKit, TapeSend — none mandatory); Product readiness & UX; Demo video (≤ 3 min recommended) | official page |
| X Layer / TapeOut requirement | Must build within the TapeOut ecosystem and use **TapeOut circuits, contracts or onchain data on X Layer** (or run on X Layer DeWEB), and **provide the relevant addresses**. Not everything must run in a circuit; no own processor required | requirements + FAQ |
| Submission format | Project description explaining the product/service, target users and how to reach them, revenue model, and why users pay and stay. Apps/tools must give an **access link** and say which TapeOut projects/features they use. Circuit projects add the processor address and circuit ID. Existing projects must describe the new work. Demo video recommended | requirements, T&C §4 |
| Eligibility | Individuals or teams; 18+ (or age of majority); **Restricted Persons** under the X Layer ToS are excluded. The ToS list (Cuba, Iran, North Korea, Crimea/Donetsk/Sevastopol/Luhansk, plus sanctioned or FATF high-risk jurisdictions) **does not name Indonesia** → Indonesian individuals appear eligible. The organizer may require identity checks for winners. Final organizer confirmation is **BELUM TERVERIFIKASI** | T&C §3, §8; https://web3.okx.com/help/x-layer-terms-of-service |
| Demo Day | Online event; shortlisted teams attend an offline Demo Day (location and date **BELUM TERVERIFIKASI**) | official page |
| Support | Telegram: https://t.me/+-7ouB60aYig2MmM1 | official page |
| IP | Entrant keeps ownership; organizer gets a non-exclusive licence to showcase | T&C §9 |
| Misconduct | Fabricated functionality or data → disqualification. That is why GIO labels all DEMO data | T&C §10 |

## What TapeOut is (from official/primary sources)
- TapeOut is an on-chain "circuit" protocol. **Processors** are circuit-NFT contracts created by a factory. A **circuit #ID** is an NFT bound to an ERC-6551 **container**. Containers can hold a whole website (**DeWEB**) that **TapeKit** reads and verifies byte by byte. Names look like `<#ID>.2.<processor>.tape` on X Layer (area code 2).
- X Layer contracts (TapeKit `kernel/src/config.js`, MIT, re-verified live on 2 Dec 2026): factory `0x1f09daefa827f02cbb40967cc91b259763760761`, opener `0x536add8f30f03b69f6fbf29d425a816a0dc50106`, SiteRegistry `0xd6efb7adcc9c83dc4924ad56f6a8e4e969b9adb6`, DomainBinding `0x68809fd2fb343aa57d0aeb7f33defe477c9666f9`. Live `cpuCount()` = 474 processors.
- Ecosystem tools named by the organizer: DeWEB, FabX (https://fabx.tech), TapeCode (https://tape4fun.com/en/tapecode.html), TapeKit (https://github.com/TapeOutProtocol/TapeKit), TapeSend (live only on BNB per the TapeKit README; X Layer status **BELUM TERVERIFIKASI**).
- Creating your own processor or taping out a circuit costs OKB on X Layer (tapeout.net/#create/xlayer, per a community tutorial). **Not done**: it is a paid transaction that needs the owner's approval.

## Official dev resources
- X Layer docs: https://web3.okx.com/xlayer/docs and https://github.com/okx/xlayer-docs
- Mainnet: chainId 196, RPC https://rpc.xlayer.tech (or https://xlayerrpc.okx.com), explorer https://www.oklink.com/x-layer, gas token OKB
- Testnet: chainId 1952, RPC https://testrpc.xlayer.tech (or https://xlayertestrpc.okx.com/terigon), explorer https://www.oklink.com/x-layer-testnet, faucet https://web3.okx.com/xlayer/faucet (max 0.2 OKB; needs a browser and a connected wallet)
- OKX Onchain OS dev portal: https://web3.okx.com/onchainos/dev-portal (DEX/wallet APIs need API keys — not used)
- Public RPC limit observed: `eth_getLogs` max 100 blocks per call (OKX and dRPC free tier)
