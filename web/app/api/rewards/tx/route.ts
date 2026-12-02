import { verifyTx } from "../../../../lib/rewards";
import { fail, json, limited, tooMany } from "../../../../lib/http";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (limited(req)) return tooMany();
  const hash = new URL(req.url).searchParams.get("hash")?.trim() ?? "";
  if (!/^0x[0-9a-fA-F]{64}$/.test(hash)) return fail(new Error("hash must be a 0x-prefixed 32-byte transaction hash"));
  try { return json(await verifyTx(hash)); } catch (e) { return fail(e, 404); }
}
