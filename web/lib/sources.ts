import type { Opportunity } from "./types";
import { CURATED } from "./curated";
import { DEMO_OPPORTUNITIES } from "./demo";

const UA = { "User-Agent": "GIO-Bounty-Intelligence/1.0 (+hackathon prototype)", Accept: "application/json" };
const cache = new Map<string, { at: number; data: Opportunity[]; error?: string }>();
const TTL = 10 * 60 * 1000;

type Cached = { at: number; data: Opportunity[]; error?: string };
async function cached(key: string, fn: () => Promise<Opportunity[]>): Promise<Cached> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < (hit.error ? 60_000 : TTL)) return hit;
  try {
    const data = await fn();
    const v: Cached = { at: Date.now(), data };
    cache.set(key, v);
    return v;
  } catch (e) {
    const v = { at: Date.now(), data: hit?.data ?? [], error: (e as Error).message };
    cache.set(key, v);
    return v;
  }
}

const MONTHS: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
/** "Oct 30 - Dec 04, 2026" → end date (23:59:59 UTC, date-only precision: Devpost list API gives no time/zone). */
export function parseDevpostEnd(s: string): string | null {
  const m = s.match(/([A-Za-z]{3})\s+(\d{1,2}),\s*(\d{4})\s*$/);
  if (!m) return null;
  const mon = MONTHS[m[1].toLowerCase()];
  if (mon === undefined) return null;
  return new Date(Date.UTC(Number(m[3]), mon, Number(m[2]), 23, 59, 59)).toISOString();
}
export function parseMoney(s: string): number | null {
  const clean = s.replace(/<[^>]+>/g, "");
  const m = clean.match(/\$\s?([\d,]+(?:\.\d+)?)\s*(k)?/i);
  if (!m) return null;
  const v = parseFloat(m[1].replace(/,/g, "")) * (m[2] ? 1000 : 1);
  return Number.isFinite(v) ? v : null;
}

export async function fetchDevpost(): Promise<Opportunity[]> {
  const out: Opportunity[] = [];
  for (const page of [1, 2]) {
    const r = await fetch(`https://devpost.com/api/hackathons?status[]=open&page=${page}`, { headers: UA, cache: "no-store" });
    if (!r.ok) throw new Error(`Devpost HTTP ${r.status}`);
    const j = await r.json();
    for (const h of j.hackathons ?? []) {
      if (h.invite_only) continue;
      const usd = parseMoney(String(h.prize_amount ?? ""));
      out.push({
        id: `devpost:${h.id}`,
        title: h.title,
        source: "devpost",
        sourceUrl: h.url,
        organizer: h.organization_name || null,
        organizerVerified: h.managed_by_devpost_badge ? true : null,
        kind: "hackathon",
        rewardText: usd ? `$${usd.toLocaleString("en-US")} in prizes (${h.prizes_counts?.cash ?? "?"} cash prizes)` : "Prize amount not stated",
        rewardUSD: usd && usd > 0 ? usd : null,
        rewardToken: usd ? "USD" : null,
        prizeCount: h.prizes_counts?.cash ?? null,
        deadline: parseDevpostEnd(String(h.submission_period_dates ?? "")),
        deadlinePrecision: "date-only",
        status: h.open_state === "open" ? "open" : "closed",
        participants: h.registrations_count ?? null,
        participantsKind: "registrations",
        requirements: [h.displayed_location?.location ? `Location: ${h.displayed_location.location}` : "Location: unknown"],
        capitalRequired: false,
        description: (h.themes ?? []).map((t: { name: string }) => t.name).join(", "),
        tags: (h.themes ?? []).map((t: { name: string }) => t.name.toLowerCase()),
        isDemo: false,
        fetchedAt: new Date().toISOString(),
      });
    }
  }
  return out;
}

export async function fetchSuperteam(): Promise<Opportunity[]> {
  const r = await fetch("https://earn.superteam.fun/api/listings?take=50", { headers: UA, cache: "no-store", redirect: "follow" });
  if (!r.ok) throw new Error(`Superteam HTTP ${r.status}`);
  const j = await r.json();
  const stable = new Set(["USDC", "USDT", "USDG", "PYUSD"]);
  return (Array.isArray(j) ? j : []).map((l: any): Opportunity => ({
    id: `superteam:${l.id}`,
    title: l.title,
    source: "superteam",
    sourceUrl: `https://earn.superteam.fun/listing/${l.slug}`,
    organizer: l.sponsor?.name ?? null,
    organizerVerified: l.sponsor?.isVerified ?? null,
    kind: l.type === "hackathon" ? "hackathon" : "bounty",
    rewardText: l.rewardAmount ? `${Number(l.rewardAmount).toLocaleString("en-US")} ${l.token}` : l.compensationType === "variable" ? "Variable (ask-based)" : "Not stated",
    rewardUSD: l.rewardAmount && stable.has(String(l.token).toUpperCase()) ? Number(l.rewardAmount) : null,
    rewardToken: l.token ?? null,
    prizeCount: null,
    deadline: l.deadline ? new Date(l.deadline).toISOString() : null,
    deadlinePrecision: l.deadline ? "exact" : "unknown",
    status: l.status === "OPEN" ? "open" : "closed",
    participants: l._count?.Submission ?? null,
    participantsKind: "submissions",
    requirements: [l.agentAccess === "HUMAN_ONLY" ? "Human-only submissions" : "Agents allowed"],
    capitalRequired: false,
    tags: [l.type, String(l.token).toLowerCase()],
    isDemo: false,
    fetchedAt: new Date().toISOString(),
  }));
}

export async function fetchGithub(): Promise<Opportunity[]> {
  const q = encodeURIComponent('label:"💎 Bounty" is:issue is:open');
  const headers: Record<string, string> = { ...UA, Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`; // optional, server-side only
  const r = await fetch(`https://api.github.com/search/issues?q=${q}&sort=created&order=desc&per_page=30`, { headers, cache: "no-store" });
  if (!r.ok) throw new Error(`GitHub HTTP ${r.status}`);
  const j = await r.json();
  return (j.items ?? []).map((it: any): Opportunity => {
    const labels: string[] = (it.labels ?? []).map((l: any) => l.name);
    const usd = parseMoney([it.title, ...labels].join(" "));
    const repo = String(it.repository_url).split("/repos/")[1];
    return {
      id: `github:${it.id}`,
      title: it.title,
      source: "github",
      sourceUrl: it.html_url,
      organizer: repo ?? null,
      organizerVerified: null,
      kind: "issue",
      rewardText: usd ? `$${usd.toLocaleString("en-US")} (from issue title/labels)` : "Amount not in title/labels",
      rewardUSD: usd,
      rewardToken: usd ? "USD" : null,
      prizeCount: 1,
      deadline: null,
      deadlinePrecision: "unknown",
      status: it.state === "open" ? "open" : "closed",
      participants: it.comments ?? null,
      participantsKind: "submissions",
      requirements: ["Merged PR that closes the issue (typical Algora flow — check the issue)"],
      capitalRequired: false,
      tags: labels.map((l) => l.toLowerCase()),
      isDemo: false,
      fetchedAt: new Date().toISOString(),
    };
  });
}

export async function discover(opts: { demo?: boolean } = {}) {
  const now = new Date().toISOString();
  if (opts.demo) return { opportunities: DEMO_OPPORTUNITIES.map((d) => ({ ...d, fetchedAt: now })), sources: [{ name: "demo", ok: true, count: DEMO_OPPORTUNITIES.length }] };
  const [dp, st, gh] = await Promise.all([cached("devpost", fetchDevpost), cached("superteam", fetchSuperteam), cached("github", fetchGithub)]);
  const curated = CURATED.map(({ lastVerified, ...c }) => ({ ...c, fetchedAt: `${lastVerified}T00:00:00.000Z` }));
  const sources = [
    { name: "official (curated)", ok: true, count: curated.length, url: "https://web3.okx.com/xlayer/build-x-series" },
    { name: "devpost", ok: !dp.error, count: dp.data.length, error: dp.error, url: "https://devpost.com/api/hackathons" },
    { name: "superteam", ok: !st.error, count: st.data.length, error: st.error, url: "https://earn.superteam.fun/api/listings" },
    { name: "github", ok: !gh.error, count: gh.data.length, error: gh.error, url: "https://api.github.com/search/issues" },
  ];
  return { opportunities: [...curated, ...dp.data, ...st.data, ...gh.data], sources };
}
