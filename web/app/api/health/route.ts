import { json } from "../../../lib/http";
import { llmConfigured } from "../../../lib/llm";
export const dynamic = "force-dynamic";
export async function GET() { return json({ ok: true, service: "gio-bounty-intel", llm: llmConfigured(), time: new Date().toISOString() }); }
