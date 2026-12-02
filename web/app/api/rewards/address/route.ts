import { watchAddress } from "../../../../lib/rewards";
import { fail, json, limited, tooMany } from "../../../../lib/http";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (limited(req, 15)) return tooMany();
  const p = new URL(req.url).searchParams;
  const address = p.get("address")?.trim() ?? "";
  if (!/^0x[0-9a-fA-F]{40}$/.test(address)) return fail(new Error("address must be a 0x-prefixed 20-byte address"));
  const blocks = Math.min(1500, Math.max(100, Number(p.get("blocks")) || 600));
  try { return json(await watchAddress(address, blocks)); } catch (e) { return fail(e, 502); }
}
