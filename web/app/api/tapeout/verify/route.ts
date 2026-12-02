import { z } from "zod";
import { verifyCircuit } from "../../../../lib/tapeout";
import { fail, json, limited, tooMany } from "../../../../lib/http";
export const dynamic = "force-dynamic";
const Q = z.object({ processor: z.string().trim().regex(/^(\d{1,9}|0x[0-9a-fA-F]{40})$/), circuit: z.string().trim().regex(/^\d{1,18}$/) });
export async function GET(req: Request) {
  if (limited(req)) return tooMany();
  const p = new URL(req.url).searchParams;
  const q = Q.safeParse({ processor: p.get("processor") ?? "", circuit: p.get("circuit") ?? "" });
  if (!q.success) return fail(new Error("processor must be an index or 0x address; circuit must be a number"));
  try { return json(await verifyCircuit(q.data.processor, q.data.circuit)); } catch (e) { return fail(e, 502); }
}
