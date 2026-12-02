# X Layer × TapeOut integration (what is real today)

## Live, verified on X Layer mainnet (chainId 196), read-only
| Feature | Calls | Contract |
|---|---|---|
| Network status | `eth_chainId`, `eth_getBlockByNumber`, `eth_gasPrice` | https://rpc.xlayer.tech (fallback https://xlayerrpc.okx.com) |
| TapeOut ecosystem size & latest processors | `cpuCount()`, `cpuAt(i)`, `name()` | factory `0x1f09daefa827f02cbb40967cc91b259763760761` |
| TapeOut circuit verifier | `isCPU(addr)`, `ownerOf(id)`, `accountOf(proc,id)`, `isOpened(proc,id)`, `isContainerLive(container)` | factory, processor, opener `0x536add8f30f03b69f6fbf29d425a816a0dc50106`, DomainBinding `0x68809fd2fb343aa57d0aeb7f33defe477c9666f9` |
| Payout verifier | `eth_getTransactionByHash`, `eth_getTransactionReceipt`, ERC-20 `Transfer` decoding | USDT `0x1E4a5963aBFD975d8c9021ce480b42188849D41d`, USD₮0 `0x779Ded0c9e1022225f8E0630b35a9b54bE713736`, USDG `0x4ae46a509f6b1d9056937ba4500cb143933d2dc8` (each `symbol()` read on-chain) |
| Wallet watch | `eth_getBalance`, `balanceOf`, `eth_getLogs` (100-block chunks) | same tokens |

Example verified live on 2 Dec 2026: processor #0 = `0x839bdD6fa7A66416A609A735e11DE5411B98574e` ("OnlyTestXLayer"). Circuit #1 is owned by `0x571d…aF15`, with container `0xE2E5…50aB` opened and DeWEB not live; on-chain name `1.2.0.tape`. Total processors: 474.

## Ready but not deployed (needs owner action)
- `contracts/GioBountyRegistry.sol` compiles, and 8/8 Hardhat tests pass.
- `eth_estimateGas` dry-run for the deploy (no tx sent) gives **1,169,545 gas** on both testnet and mainnet. At 0.02 gwei that is about **0.0000234 OKB**.
- Testnet deploy: run `npx hardhat run scripts/deploy.js --network xlayerTestnet` once the box-generated **testnet-only** address `0x07B80a21008DE3569643b19D0d9E1edC732F635F` has testnet OKB. The official faucet needs a browser and a connected wallet, so this needs user action.
- Mainnet deploy is blocked in the script unless `ALLOW_MAINNET_DEPLOY=yes`, because it spends real OKB and needs the owner's approval.

## Not done (honest)
- No transactions have been sent on any chain. No TapeOut processor or circuit has been created by us: that costs OKB and needs approval.
- GIO is not hosted on DeWEB yet. The Next.js server routes would need a separate API host; a static export of the UI could go on DeWEB later.
- OKX Onchain OS / DEX APIs are not used, because they need API keys.
