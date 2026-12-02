import { sampleRecentTransfer } from "../../../../lib/rewards";
import { fail, json, limited, tooMany } from "../../../../lib/http";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (limited(req, 15)) return tooMany();
  try { return json({ note: "A real recent USD₮0 transfer on X Layer mainnet, used only as sample input. It is NOT a bounty payout.", sample: await sampleRecentTransfer() }); } catch (e) { return fail(e, 502); }
}
