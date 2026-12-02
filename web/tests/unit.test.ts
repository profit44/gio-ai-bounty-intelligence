import { describe, expect, it } from "vitest";
import { analyze, analyzeCustom, domainFlags, recommend, textFlags } from "../lib/scoring";
import { parseDevpostEnd, parseMoney } from "../lib/sources";
import { DEMO_OPPORTUNITIES } from "../lib/demo";
import { CURATED } from "../lib/curated";
import type { Opportunity } from "../lib/types";

const now = new Date("2026-12-02T11:00:00Z");
const base: Opportunity = { id: "t", title: "Test bounty", source: "superteam", sourceUrl: "https://earn.superteam.fun/listing/x", organizer: "Org", organizerVerified: true, kind: "bounty", rewardText: "3000 USDC", rewardUSD: 3000, rewardToken: "USDC", prizeCount: 3, deadline: "2026-12-12T00:00:00Z", deadlinePrecision: "exact", status: "open", participants: 10, participantsKind: "submissions", requirements: [], capitalRequired: false, tags: [], isDemo: false, fetchedAt: "" };

describe("parsers", () => {
  it("parses Devpost end dates", () => {
    expect(parseDevpostEnd("Oct 30 - Dec 04, 2026")).toBe("2026-12-04T23:59:59.000Z");
    expect(parseDevpostEnd("Nov 10, 2026 - Jan 15, 2027")).toBe("2027-01-15T23:59:59.000Z");
    expect(parseDevpostEnd("garbage")).toBeNull();
  });
  it("parses money", () => {
    expect(parseMoney("$<span data-currency-value>100,000</span>")).toBe(100000);
    expect(parseMoney("💎 Bounty $50: fix")).toBe(50);
    expect(parseMoney("$2.5k")).toBe(2500);
    expect(parseMoney("no amount")).toBeNull();
  });
});

describe("scam detector", () => {
  it("flags seed phrase, deposits, connect-to-claim", () => {
    const keys = textFlags("Enter your 12-word recovery phrase, connect your wallet to claim, pay a small fee of 0.05 OKB").map((f) => f.key);
    expect(keys).toEqual(expect.arrayContaining(["seed", "connect", "deposit"]));
  });
  it("flags lookalike, shortener, punycode, http", () => {
    expect(domainFlags("https://okx-airdrop.xyz/claim").map((f) => f.key)).toEqual(expect.arrayContaining(["lookalike", "tld"]));
    expect(domainFlags("https://bit.ly/abc").map((f) => f.key)).toContain("shortener");
    expect(domainFlags("https://xn--okx-xyz.com").map((f) => f.key)).toContain("punycode");
    expect(domainFlags("http://devpost.com").map((f) => f.key)).toContain("nohttps");
  });
  it("does not flag official domains", () => {
    expect(domainFlags("https://web3.okx.com/xlayer/build-x-series")).toEqual([]);
    expect(domainFlags("https://kiroween.devpost.com/")).toEqual([]);
    expect(domainFlags("https://github.com/org/repo/issues/1")).toEqual([]);
  });
  it("custom analysis rates an obvious scam critical", () => {
    const a = analyzeCustom({ text: "Connect your wallet to claim your airdrop now. Guaranteed 100% profit. Pay a small fee of 0.1 ETH", url: "https://okx-claim.xyz" });
    expect(a.scam.level).toBe("critical");
    expect(a.recommended).toBe(false);
  });
});

describe("scoring & recommendation", () => {
  it("scores a clean listing and passes V2", () => {
    const a = analyze(base, now);
    expect(a.eligibleV2).toBe(true);
    expect(a.verification).toBe("verified");
    expect(a.score).toBeGreaterThanOrEqual(0);
    expect(a.score).toBeLessThanOrEqual(100);
    expect(a.breakdown.verification + a.breakdown.profitability + a.breakdown.safety + a.breakdown.feasibility).toBe(a.score);
  });
  it("fails V2 when expired, capital needed or prize unclear", () => {
    expect(analyze({ ...base, deadline: "2026-11-01T00:00:00Z" }, now).eligibleV2).toBe(false);
    expect(analyze({ ...base, capitalRequired: true }, now).eligibleV2).toBe(false);
    expect(analyze({ ...base, rewardUSD: null, rewardText: "TBA" }, now).eligibleV2).toBe(false);
  });
  it("never recommends demo scams", () => {
    const items = DEMO_OPPORTUNITIES.map((o) => ({ o, a: analyze(o) }));
    const r = recommend(items);
    expect(r.best?.o.id).toBe("demo:1");
    for (const id of ["demo:2", "demo:4", "demo:5"]) expect(items.find((x) => x.o.id === id)!.a.recommended).toBe(false);
  });
  it("returns null when nothing qualifies", () => {
    const r = recommend([{ o: { ...base, status: "closed" }, a: analyze({ ...base, status: "closed" }, now) }]);
    expect(r.best).toBeNull();
  });
  it("prefers real data over demo when both present", () => {
    const real = { o: base, a: analyze(base, now) };
    const demo = { o: DEMO_OPPORTUNITIES[0], a: { ...analyze(DEMO_OPPORTUNITIES[0]), score: 99, recommended: true } };
    expect(recommend([real, demo]).best?.o.isDemo ?? false).toBe(false);
  });
  it("demo data is always labelled", () => {
    for (const d of DEMO_OPPORTUNITIES) { expect(d.isDemo).toBe(true); expect(d.title.startsWith("[DEMO]")).toBe(true); }
    for (const c of CURATED) expect(c.isDemo).toBe(false);
  });
});
