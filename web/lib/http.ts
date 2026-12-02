import { NextResponse } from "next/server";
const hits = new Map<string, { n: number; t: number }>();
/** Tiny in-memory rate limit (per IP, per minute). Good enough for a single-instance demo server. */
export function limited(req: Request, max = 30) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const key = `${ip}|${new URL(req.url).pathname}`; // separate budget per endpoint
  const now = Date.now();
  const h = hits.get(key);
  if (!h || now - h.t > 60_000) { hits.set(key, { n: 1, t: now }); return false; }
  h.n++;
  return h.n > max;
}
export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
export const fail = (e: unknown, status = 400) => json({ error: e instanceof Error ? e.message.split("\n")[0].slice(0, 300) : String(e) }, status);
export const tooMany = () => json({ error: "Rate limited, try again in a minute" }, 429);
