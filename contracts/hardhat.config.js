require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const pk = process.env.DEPLOYER_PRIVATE_KEY; // testnet-only dev key, never commit
const accounts = pk && /^0x[0-9a-fA-F]{64}$/.test(pk) ? [pk] : [];

module.exports = {
  solidity: { version: "0.8.24", settings: { optimizer: { enabled: true, runs: 200 } } },
  networks: {
    // Official X Layer endpoints (docs: github.com/okx/xlayer-docs, developer/network-information)
    xlayerTestnet: { url: process.env.XLAYER_TESTNET_RPC || "https://testrpc.xlayer.tech", chainId: 1952, accounts },
    // Mainnet deploy costs real OKB: requires explicit owner approval. Guarded in scripts/deploy.js.
    xlayer: { url: process.env.XLAYER_RPC || "https://rpc.xlayer.tech", chainId: 196, accounts },
  },
};
