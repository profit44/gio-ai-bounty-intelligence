import { z } from "zod";
import { llmConfigured, llmExplain } from "../../../lib/llm";
import { fail, json, limited, tooMany } from "../../../lib/http";
export const dynamic = "force-dynamic";
const B = z.object({ lang: z.enum(["en", "id"]).default("en"), facts: z.record(z.string(), z.any()) });
export async function POST(req: Request) {
  if (limited(req, 15)) return tooMany();
  if (!llmConfigured()) return json({ configured: false, text: null });
  try {
    const b = B.safeParse(await req.json());
    if (!b.success) return fail(new Error("Invalid body"));
    return json({ configured: true, text: await llmExplain(b.data.facts, b.data.lang) });
  } catch (e) { return fail(e, 502); }
}
