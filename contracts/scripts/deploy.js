// Usage: npx hardhat run scripts/deploy.js --network xlayerTestnet
// Mainnet (chainId 196) spends real OKB and is refused unless ALLOW_MAINNET_DEPLOY=yes (owner approval required).
const { ethers, network } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const { chainId } = await ethers.provider.getNetwork();
  if (chainId === 196n && process.env.ALLOW_MAINNET_DEPLOY !== "yes") {
    throw new Error("Refusing mainnet deploy: needs explicit owner approval (set ALLOW_MAINNET_DEPLOY=yes).");
  }
  const [deployer] = await ethers.getSigners();
  if (!deployer) throw new Error("DEPLOYER_PRIVATE_KEY missing in contracts/.env");
  const bal = await ethers.provider.getBalance(deployer.address);
  console.log(`network=${network.name} chainId=${chainId} deployer=${deployer.address} balance=${ethers.formatEther(bal)} OKB`);
  if (bal === 0n) throw new Error("Deployer has 0 OKB. Fund it from the official faucet: https://web3.okx.com/xlayer/faucet");
  const c = await (await ethers.getContractFactory("GioBountyRegistry")).deploy();
  const rcpt = await c.deploymentTransaction().wait();
  const out = { network: network.name, chainId: Number(chainId), address: await c.getAddress(), txHash: rcpt.hash, block: rcpt.blockNumber, deployedAt: new Date().toISOString() };
  console.log(JSON.stringify(out, null, 2));
  fs.writeFileSync(path.join(__dirname, "..", `deployment-${chainId}.json`), JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error(e.message || e); process.exit(1); });
