import { mainnetClient, testnetClient, REGISTRY, TAPEOUT } from "../../../lib/chain";
import { tapeoutOverview } from "../../../lib/tapeout";
import { fail, json, limited, tooMany } from "../../../lib/http";
export const dynamic = "force-dynamic";
let cache: { at: number; data: unknown } | null = null;
export async function GET(req: Request) {
  if (limited(req, 30)) return tooMany();
  try {
    if (cache && Date.now() - cache.at < 15_000) return json(cache.data);
    const [chainId, block, gas, tapeout, tChain, tBlock] = await Promise.all([
      mainnetClient.getChainId(), mainnetClient.getBlock(), mainnetClient.getGasPrice(), tapeoutOverview(8),
      testnetClient.getChainId().catch(() => null), testnetClient.getBlockNumber().catch(() => null),
    ]);
    const data = {
      mainnet: { chainId, block: Number(block.number), blockTime: new Date(Number(block.timestamp) * 1000).toISOString(), txCount: block.transactions.length, gasPriceGwei: Number(gas) / 1e9 },
      testnet: { chainId: tChain, block: tBlock === null ? null : Number(tBlock) },
      tapeout: { ...tapeout, contracts: TAPEOUT },
      registry: REGISTRY,
    };
    cache = { at: Date.now(), data };
    return json(data);
  } catch (e) { return fail(e, 502); }
}
