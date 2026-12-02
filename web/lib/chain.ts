import { createPublicClient, defineChain, fallback, http } from "viem";

// Sources: X Layer docs (github.com/okx/xlayer-docs → developer/network-information, rpc-endpoints)
// and TapeKit kernel/src/config.js (github.com/TapeOutProtocol/TapeKit), both verified with live eth_call on 2026-12-02.
export const xLayer = defineChain({
  id: 196,
  name: "X Layer",
  nativeCurrency: { name: "OKB", symbol: "OKB", decimals: 18 },
  rpcUrls: { default: { http: [process.env.XLAYER_RPC || "https://rpc.xlayer.tech", "https://xlayerrpc.okx.com"] } },
  blockExplorers: { default: { name: "OKLink", url: "https://www.oklink.com/x-layer" } },
  contracts: { multicall3: { address: "0xcA11bde05977b3631167028862bE2a173976CA11" } }, // code present on X Layer (eth_getCode, 2026-12-02)
});

export const xLayerTestnet = defineChain({
  id: 1952,
  name: "X Layer Testnet",
  nativeCurrency: { name: "OKB", symbol: "OKB", decimals: 18 },
  rpcUrls: { default: { http: [process.env.XLAYER_TESTNET_RPC || "https://testrpc.xlayer.tech"] } },
  blockExplorers: { default: { name: "OKLink", url: "https://www.oklink.com/x-layer-testnet" } },
  testnet: true,
});

export const mainnetClient = createPublicClient({
  chain: xLayer,
  transport: fallback(xLayer.rpcUrls.default.http.map((u) => http(u, { timeout: 12_000, retryCount: 1 }))),
});

export const testnetClient = createPublicClient({ chain: xLayerTestnet, transport: http(undefined, { timeout: 12_000 }) });

/** TapeOut protocol contracts on X Layer (same addresses on Base). Source: TapeKit kernel/src/config.js L2_CONTRACTS. */
export const TAPEOUT = {
  factory: "0x1f09daefa827f02cbb40967cc91b259763760761",
  opener: "0x536add8f30f03b69f6fbf29d425a816a0dc50106",
  siteRegistry: "0xd6efb7adcc9c83dc4924ad56f6a8e4e969b9adb6",
  domainBinding: "0x68809fd2fb343aa57d0aeb7f33defe477c9666f9",
  areaCode: 2,
} as const;

/** Stablecoins on X Layer whose symbol() was read on-chain on 2026-12-02. */
export const TOKENS = [
  { symbol: "USDT", address: "0x1E4a5963aBFD975d8c9021ce480b42188849D41d", decimals: 6 },
  { symbol: "USD₮0", address: "0x779Ded0c9e1022225f8E0630b35a9b54bE713736", decimals: 6 },
  { symbol: "USDG", address: "0x4ae46a509f6b1d9056937ba4500cb143933d2dc8", decimals: 6 },
] as const;

export const explorerTx = (h: string) => `https://www.oklink.com/x-layer/tx/${h}`;
export const explorerAddr = (a: string) => `https://www.oklink.com/x-layer/address/${a}`;

/** Optional: our own registry contract (filled only after a real deploy). */
export const REGISTRY = {
  testnet: process.env.GIO_REGISTRY_TESTNET || "",
  mainnet: process.env.GIO_REGISTRY_MAINNET || "",
};
