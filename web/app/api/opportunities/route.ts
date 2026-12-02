import { discover } from "../../../lib/sources";
import { analyze, recommend } from "../../../lib/scoring";
import { fail, json, limited, tooMany } from "../../../lib/http";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (limited(req, 20)) return tooMany();
  try {
    const demo = new URL(req.url).searchParams.get("demo") === "1";
    const { opportunities, sources } = await discover({ demo });
    const items = opportunities.map((o) => ({ o, a: analyze(o) }));
    const rec = recommend(items);
    const open = items.filter((x) => x.a.hoursLeft === null || x.a.hoursLeft > 0);
    const stats = {
      total: items.length,
      open: open.filter((x) => x.o.status === "open").length,
      recommended: items.filter((x) => x.a.recommended).length,
      highRisk: items.filter((x) => x.a.scam.level === "high" || x.a.scam.level === "critical").length,
      totalRewardUSD: Math.round(open.reduce((s, x) => s + (x.o.rewardUSD ?? 0), 0)),
      bySource: Object.entries(items.reduce<Record<string, number>>((m, x) => ((m[x.o.source] = (m[x.o.source] ?? 0) + 1), m), {})).map(([name, count]) => ({ name, count })),
      byRisk: ["low", "medium", "high", "critical"].map((l) => ({ level: l, count: items.filter((x) => x.a.scam.level === l).length })),
      scoreBuckets: [0, 20, 40, 60, 75, 90].map((lo, i, arr) => ({ range: `${lo}-${arr[i + 1] ? arr[i + 1] - 1 : 100}`, count: items.filter((x) => x.a.score >= lo && x.a.score < (arr[i + 1] ?? 101)).length })),
    };
    items.sort((x, y) => y.a.score - x.a.score);
    return json({ demo, generatedAt: new Date().toISOString(), sources, stats, recommendation: rec.best ? { id: rec.best.o.id } : null, runnersUp: rec.runnersUp.map((x) => x.o.id), items });
  } catch (e) { return fail(e, 500); }
}
