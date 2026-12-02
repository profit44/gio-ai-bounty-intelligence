import { decodeEventLog, formatEther, formatUnits, getAddress, isAddress, isHash, parseAbi, parseAbiItem } from "viem";
import { mainnetClient, TOKENS } from "./chain";

const erc20 = parseAbi(["function balanceOf(address) view returns (uint256)", "function symbol() view returns (string)", "function decimals() view returns (uint8)"]);
const transferEvt = parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)");

export type TokenTransfer = { token: string; symbol: string; from: string; to: string; amount: string; known: boolean };

/** Verify a payout transaction hash on X Layer mainnet: status, block time, native value and decoded ERC-20 transfers. */
export async function verifyTx(hash: string) {
  if (!isHash(hash)) throw new Error("Invalid transaction hash");
  const h = hash as `0x${string}`;
  const [tx, rcpt] = await Promise.all([mainnetClient.getTransaction({ hash: h }), mainnetClient.getTransactionReceipt({ hash: h })]);
  const block = await mainnetClient.getBlock({ blockNumber: rcpt.blockNumber });
  const latest = await mainnetClient.getBlockNumber();
  const transfers: TokenTransfer[] = [];
  for (const log of rcpt.logs) {
    try {
      const d = decodeEventLog({ abi: [transferEvt], data: log.data, topics: log.topics });
      const known = TOKENS.find((t) => t.address.toLowerCase() === log.address.toLowerCase());
      let symbol = known?.symbol as string | undefined;
      let decimals: number | undefined = known?.decimals;
      if (!known) {
        symbol = await mainnetClient.readContract({ address: log.address, abi: erc20, functionName: "symbol" }).catch(() => "?");
        decimals = await mainnetClient.readContract({ address: log.address, abi: erc20, functionName: "decimals" }).then(Number).catch(() => undefined);
      }
      if (decimals === undefined) continue; // ERC-721 Transfer has no decimals → skip
      transfers.push({ token: getAddress(log.address), symbol: symbol || "?", from: d.args.from, to: d.args.to, amount: formatUnits(d.args.value, decimals), known: !!known });
    } catch { /* not a Transfer */ }
  }
  return {
    chainId: 196,
    hash: h,
    status: rcpt.status,
    blockNumber: Number(rcpt.blockNumber),
    confirmations: Number(latest - rcpt.blockNumber),
    timestamp: new Date(Number(block.timestamp) * 1000).toISOString(),
    from: tx.from,
    to: tx.to,
    nativeValueOKB: formatEther(tx.value),
    transfers,
    stablecoinPaid: transfers.filter((t) => t.known).map((t) => `${t.amount} ${t.symbol} → ${t.to}`),
  };
}

/** Read balances of a payer/recipient wallet and scan recent stablecoin transfers (public RPC caps getLogs at 100 blocks). */
export async function watchAddress(address: string, blocks = 600) {
  if (!isAddress(address)) throw new Error("Invalid address");
  const a = getAddress(address);
  const latest = await mainnetClient.getBlockNumber();
  const [okb, code, ...bals] = await Promise.all([
    mainnetClient.getBalance({ address: a }),
    mainnetClient.getCode({ address: a }),
    ...TOKENS.map((t) => mainnetClient.readContract({ address: t.address as `0x${string}`, abi: erc20, functionName: "balanceOf", args: [a] })),
  ]);
  const span = Math.min(Math.max(blocks, 100), 1500);
  const ranges: [bigint, bigint][] = [];
  for (let to = latest; to > latest - BigInt(span); to -= 100n) ranges.push([to - 99n, to]);
  const transfers: (TokenTransfer & { block: number; tx: string; direction: "in" | "out" })[] = [];
  const tokenAddrs = TOKENS.map((t) => t.address as `0x${string}`);
  await Promise.all(ranges.map(async ([fromBlock, toBlock]) => {
    const [inc, out] = await Promise.all([
      mainnetClient.getLogs({ address: tokenAddrs, event: transferEvt, args: { to: a }, fromBlock, toBlock }).catch(() => []),
      mainnetClient.getLogs({ address: tokenAddrs, event: transferEvt, args: { from: a }, fromBlock, toBlock }).catch(() => []),
    ]);
    for (const [list, direction] of [[inc, "in"], [out, "out"]] as const)
      for (const l of list) {
        const t = TOKENS.find((x) => x.address.toLowerCase() === l.address.toLowerCase())!;
        transfers.push({ token: t.address, symbol: t.symbol, from: l.args.from!, to: l.args.to!, amount: formatUnits(l.args.value!, t.decimals), known: true, block: Number(l.blockNumber), tx: l.transactionHash!, direction });
      }
  }));
  transfers.sort((x, y) => y.block - x.block);
  return {
    chainId: 196, address: a, isContract: !!code && code !== "0x", latestBlock: Number(latest), scannedBlocks: span,
    balances: [{ symbol: "OKB", amount: formatEther(okb) }, ...TOKENS.map((t, i) => ({ symbol: t.symbol, amount: formatUnits(bals[i] as bigint, t.decimals) }))],
    transfers: transfers.slice(0, 50),
  };
}

/** A real, recent USD₮0 transfer on X Layer used as a sample input for the tracker (NOT a bounty payout). */
export async function sampleRecentTransfer() {
  const latest = await mainnetClient.getBlockNumber();
  for (let k = 0n; k < 10n; k++) {
    const logs = await mainnetClient.getLogs({ address: TOKENS[1].address as `0x${string}`, event: transferEvt, fromBlock: latest - 99n - k * 100n, toBlock: latest - k * 100n }).catch(() => []);
    if (logs.length) { const l = logs[logs.length - 1]; return { tx: l.transactionHash, to: l.args.to, block: Number(l.blockNumber) }; }
  }
  return null;
}
