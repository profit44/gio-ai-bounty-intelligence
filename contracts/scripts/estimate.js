// Dry-run: eth_estimateGas for deploying GioBountyRegistry on X Layer testnet AND mainnet (no tx is sent, no funds needed).
const { ethers } = require("ethers");
const art = require("../artifacts/contracts/GioBountyRegistry.sol/GioBountyRegistry.json");
(async () => {
  for (const [name, url] of [["xlayerTestnet(1952)", "https://testrpc.xlayer.tech"], ["xlayer(196)", "https://rpc.xlayer.tech"]]) {
    const p = new ethers.JsonRpcProvider(url);
    const gas = await p.estimateGas({ data: art.bytecode, from: "0x07B80a21008DE3569643b19D0d9E1edC732F635F" });
    const fee = await p.getFeeData();
    const cost = gas * (fee.gasPrice ?? 0n);
    console.log(`${name}: deploy gas ${gas} · gasPrice ${ethers.formatUnits(fee.gasPrice ?? 0n, "gwei")} gwei · est. cost ${ethers.formatEther(cost)} OKB`);
  }
})().catch((e) => { console.error(e.shortMessage || e.message); process.exit(1); });
