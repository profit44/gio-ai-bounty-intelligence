import { z } from "zod";
import { analyzeCustom } from "../../../lib/scoring";
import { fail, json, limited, tooMany } from "../../../lib/http";
export const dynamic = "force-dynamic";
const B = z.object({ title: z.string().max(200).optional(), url: z.string().max(500).optional(), text: z.string().min(1).max(8000), rewardUSD: z.number().nonnegative().max(1e9).nullable().optional(), deadline: z.string().datetime().nullable().optional() });
export async function POST(req: Request) {
  if (limited(req)) return tooMany();
  try {
    const b = B.safeParse(await req.json());
    if (!b.success) return fail(new Error("Invalid body: text (1-8000 chars) required"));
    return json(analyzeCustom(b.data));
  } catch (e) { return fail(e); }
}
