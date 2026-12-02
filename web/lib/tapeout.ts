import { getAddress, isAddress, parseAbi } from "viem";
import { mainnetClient, TAPEOUT } from "./chain";

const factoryAbi = parseAbi([
  "function cpuCount() view returns (uint256)",
  "function cpuAt(uint256) view returns (address)",
  "function isCPU(address) view returns (bool)",
]);
const cpuAbi = parseAbi(["function name() view returns (string)", "function ownerOf(uint256) view returns (address)"]);
const openerAbi = parseAbi([
  "function accountOf(address,uint256) view returns (address)",
  "function isOpened(address,uint256) view returns (bool)",
]);
const bindingAbi = parseAbi(["function isContainerLive(address) view returns (bool)"]);

export type ProcessorInfo = { index: number; address: string; name: string | null };

export async function tapeoutOverview(limit = 8) {
  const [count, block] = await Promise.all([
    mainnetClient.readContract({ address: TAPEOUT.factory, abi: factoryAbi, functionName: "cpuCount" }),
    mainnetClient.getBlockNumber(),
  ]);
  const n = Number(count);
  const idx = Array.from({ length: Math.min(limit, n) }, (_, i) => n - 1 - i);
  const addrs = await mainnetClient.multicall({
    allowFailure: true,
    contracts: idx.map((i) => ({ address: TAPEOUT.factory, abi: factoryAbi, functionName: "cpuAt", args: [BigInt(i)] }) as const),
  }).catch(async () => Promise.all(idx.map(async (i) => ({ status: "success" as const, result: await mainnetClient.readContract({ address: TAPEOUT.factory, abi: factoryAbi, functionName: "cpuAt", args: [BigInt(i)] }) }))));
  const latest: ProcessorInfo[] = await Promise.all(
    idx.map(async (i, k) => {
      const r = addrs[k];
      const address = r.status === "success" ? (r.result as string) : "";
      let name: string | null = null;
      if (address) name = await mainnetClient.readContract({ address: address as `0x${string}`, abi: cpuAbi, functionName: "name" }).catch(() => null);
      return { index: i, address, name };
    }),
  );
  return { chainId: 196, block: Number(block), processorCount: n, latest, factory: TAPEOUT.factory, readAt: new Date().toISOString() };
}

export type CircuitCheck = {
  input: { processor: string; circuitId: string };
  processorAddress: string | null;
  processorIndexResolved: number | null;
  isTapeOutProcessor: boolean;
  processorName: string | null;
  circuitOwner: string | null;
  container: string | null;
  containerOpened: boolean | null;
  dewebLive: boolean | null;
  tapeName: string | null;
  verdict: "verified" | "partial" | "not-found";
  notes: string[];
  block: number;
};

/** Verify a claimed TapeOut circuit on X Layer: processor is from the official factory, circuit NFT exists, container state, DeWEB status. */
export async function verifyCircuit(processor: string, circuitId: string): Promise<CircuitCheck> {
  const notes: string[] = [];
  const block = Number(await mainnetClient.getBlockNumber());
  const id = BigInt(circuitId);
  let address: string | null = null;
  let indexResolved: number | null = null;
  if (/^\d+$/.test(processor)) {
    indexResolved = Number(processor);
    const count = await mainnetClient.readContract({ address: TAPEOUT.factory, abi: factoryAbi, functionName: "cpuCount" });
    if (BigInt(processor) >= count) notes.push(`Processor #${processor} does not exist (factory has ${count}).`);
    else address = await mainnetClient.readContract({ address: TAPEOUT.factory, abi: factoryAbi, functionName: "cpuAt", args: [BigInt(processor)] });
  } else if (isAddress(processor)) address = getAddress(processor);
  else notes.push("Processor must be an index number or a 0x address.");

  const base: CircuitCheck = {
    input: { processor, circuitId }, processorAddress: address, processorIndexResolved: indexResolved, isTapeOutProcessor: false,
    processorName: null, circuitOwner: null, container: null, containerOpened: null, dewebLive: null, tapeName: null, verdict: "not-found", notes, block,
  };
  if (!address) return base;
  const a = address as `0x${string}`;
  base.isTapeOutProcessor = await mainnetClient.readContract({ address: TAPEOUT.factory, abi: factoryAbi, functionName: "isCPU", args: [a] }).catch(() => false);
  if (!base.isTapeOutProcessor) { notes.push("Address is NOT a processor created by the official TapeOut factory on X Layer."); return base; }
  base.processorName = await mainnetClient.readContract({ address: a, abi: cpuAbi, functionName: "name" }).catch(() => null);
  base.circuitOwner = await mainnetClient.readContract({ address: a, abi: cpuAbi, functionName: "ownerOf", args: [id] }).catch(() => null);
  if (!base.circuitOwner) { notes.push(`Circuit #${circuitId} has not been taped out (ownerOf reverted).`); base.verdict = "partial"; return base; }
  base.container = await mainnetClient.readContract({ address: TAPEOUT.opener, abi: openerAbi, functionName: "accountOf", args: [a, id] }).catch(() => null);
  base.containerOpened = await mainnetClient.readContract({ address: TAPEOUT.opener, abi: openerAbi, functionName: "isOpened", args: [a, id] }).catch(() => null);
  if (base.container && base.containerOpened)
    base.dewebLive = await mainnetClient.readContract({ address: TAPEOUT.domainBinding, abi: bindingAbi, functionName: "isContainerLive", args: [base.container as `0x${string}`] }).catch(() => null);
  if (base.processorIndexResolved === null) {
    // reverse-lookup is O(n); skip and show the address form only
    base.tapeName = null;
  } else base.tapeName = `${circuitId}.${TAPEOUT.areaCode}.${base.processorIndexResolved}.tape`;
  base.verdict = "verified";
  return base;
}
