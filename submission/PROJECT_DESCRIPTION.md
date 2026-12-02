# GIO AI Bounty Intelligence
**Find Opportunities. Verify Rewards. Execute Smarter.**

## What it is
GIO is a web app that finds paid opportunities (hackathons, bounties, open-source bounty issues) from official sources and checks whether each one is real. It verifies the prize, deadline, organizer and requirements, runs an explainable scam detector, and works out an expected dollars-per-hour score. It then makes **one** recommendation, or honestly says *"NO QUALIFYING OPPORTUNITY"*.

GIO is built on **X Layer × TapeOut**. Anyone can check two things on-chain. First, whether a project's claimed TapeOut circuit is real: is the processor from the official factory, does the circuit NFT exist, is the container open, is the DeWEB site live. Second, whether a sponsor really paid: GIO decodes the X Layer receipt for USDT, USD₮0 and USDG transfers.

## Target users and how we reach them
- **Builders and bounty hunters** (Indonesia and SEA first) who lose time on fake, expired or capital-hungry "opportunities". We reach them through Telegram and Discord builder communities, X Layer and TapeOut community channels, hackathon Discords, Superteam and Devpost communities, and Indonesian Web3 groups.
- **Hackathon organizers and ecosystem teams** (for example the X Layer and TapeOut teams) who need to check submitted processor addresses and circuit IDs at scale. Reached through ecosystem partnerships.
- **Sponsors** who want their payouts to be publicly verifiable. Reached through the organizers above.

## Revenue model (proposed; no revenue yet)
1. **Pro plan for hunters** (~$5–9/month): real-time alerts, personal fit scoring, a watchlist, Telegram notifications and deadline reminders.
2. **Verification API for organizers and platforms**: pay per check or a monthly fee to batch-verify TapeOut circuit claims and payout transactions.
3. **"Verified Payer" badge** for sponsors: an on-chain attestation written to `GioBountyRegistry` after GIO verifies their past payouts.
4. **Featured listings**, always labelled and never allowed to change scores.

## Why users pay and keep using it
- Hunters save hours every week and avoid scams that cost real money (seed-phrase, deposit and "connect-to-claim" traps).
- GIO decides with them: it ranks by expected value, refuses bad deals, and deadlines change daily, which brings users back.
- Organizers get a free, trust-minimised check of TapeOut claims straight from X Layer, with no screenshots and no manual explorer digging.

## TapeOut ecosystem features used
- **TapeOut processor factory on X Layer** (`0x1f09…0761`): `cpuCount`, `cpuAt`, `isCPU`
- **Processor (circuit NFT) contracts**: `name`, `ownerOf(circuitId)`
- **Circuit container opener** (`0x536a…0106`): `accountOf`, `isOpened` (ERC-6551 containers)
- **DeWEB DomainBinding** (`0x6880…66f9`): `isContainerLive` (is the DeWEB site paid and live)
- Contract addresses and naming (`<#ID>.2.<processor>.tape`) come from **TapeKit** (MIT).
- Planned, needing owner approval and OKB: publish GIO's static front-end as a DeWEB site via TapeKit/TapeCode, and deploy `GioBountyRegistry` on X Layer mainnet.

## Built during the event
Everything in this repository was written on 2 Dec 2026, inside the event window (16 Oct to 7 Dec 2026). It is not an existing project.

## Relevant addresses
- TapeOut contracts read (X Layer mainnet, chain 196): factory `0x1f09daefa827f02cbb40967cc91b259763760761`, opener `0x536add8f30f03b69f6fbf29d425a816a0dc50106`, DomainBinding `0x68809fd2fb343aa57d0aeb7f33defe477c9666f9`
- GIO's own contract: `GioBountyRegistry`. **Not deployed yet**: the address will be added after deployment.
- Source repository: https://github.com/profit44/gio-ai-bounty-intelligence
- Access link: https://gio-ai-bounty-intelligence.vercel.app (Vercel production; also https://gio-ai-bounty-intelligence-profit44.vercel.app). It also runs locally with `npm run build && npm start`.


**Demo video (2:10, 1080p, EN voiceover + subtitles):** https://github.com/profit44/gio-ai-bounty-intelligence/releases/download/v1.0-demo/GIO_DEMO_FINAL.mp4
