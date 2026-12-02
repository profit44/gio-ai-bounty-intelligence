import type { Analysis, Check, Opportunity, ScamFlag } from "./types";

const OFFICIAL_DOMAINS = ["okx.com", "devpost.com", "superteam.fun", "github.com", "dorahacks.io", "gitcoin.co", "immunefi.com", "hackerone.com", "ethglobal.com", "layer3.xyz", "galxe.com", "opengame.io"];
const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "cutt.ly", "rb.gy", "is.gd", "shorturl.at", "linktr.ee"];
const RISKY_TLDS = [".xyz", ".top", ".click", ".icu", ".live", ".claim", ".gift", ".win", ".site", ".online"];

const TEXT_RULES: { key: string; label: string; weight: number; re: RegExp }[] = [
  { key: "seed", label: "Asks for seed phrase / private key", weight: 60, re: /(seed|recovery|secret)\s*phrase|private\s*key|mnemonic|12[- ]word|24[- ]word/i },
  { key: "deposit", label: "Requires a deposit, fee or payment to join/claim", weight: 40, re: /(pay|send|deposit|transfer)\s+(a\s+)?(small\s+)?(fee|gas fee|deposit|\d+\s*(usdt|usdc|eth|okb|sol|bnb))|registration fee|activation fee|unlock fee/i },
  { key: "buytoken", label: "Requires buying/holding a token", weight: 30, re: /(buy|purchase|hold|stake)\s+(at least\s+)?[\d,.]*\s*\$?[a-z]{2,8}\s*(token|coin)s?|must hold|minimum holding/i },
  { key: "connect", label: "Connect-wallet-to-claim pattern", weight: 30, re: /connect\s+(your\s+)?wallet\s+(to\s+)?(claim|receive|verify|validate|sync)|claim\s+(your\s+)?(airdrop|reward)s?\s+now|wallet\s+(sync|validation|rectify)/i },
  { key: "guarantee", label: "Guaranteed / unrealistic returns", weight: 25, re: /guarantee[sd]?|risk[- ]free|100%\s*(profit|win)|double your|10x\s+(guaranteed|returns)|passive income/i },
  { key: "urgency", label: "Pressure / extreme urgency", weight: 15, re: /(only|last)\s+\d+\s+(spots|hours|minutes)|act now|limited time|expires in \d+\s*(min|minutes)|hurry/i },
  { key: "dm", label: "Moves you to DMs / Telegram admin", weight: 15, re: /dm\s+(me|admin)|contact\s+(admin|support)\s+on\s+telegram|whatsapp\s+me|t\.me\/[a-z0-9_]*admin/i },
  { key: "referral", label: "Reward depends on mass referrals", weight: 15, re: /invite\s+\d{2,}\s+(friends|people)|refer\s+\d{2,}|referral\s+(target|quota)/i },
  { key: "kyc_unofficial", label: "Asks for ID/selfie outside an official platform", weight: 20, re: /send\s+(your\s+)?(passport|ktp|id card|selfie)/i },
];

function hostOf(url: string) { try { return new URL(url).hostname.toLowerCase(); } catch { return ""; } }
export function domainFlags(url: string): ScamFlag[] {
  const flags: ScamFlag[] = [];
  if (!url) return [{ key: "nourl", label: "No source URL", weight: 15 }];
  if (!/^https:\/\//i.test(url)) flags.push({ key: "nohttps", label: "Source is not HTTPS", weight: 15, evidence: url });
  const h = hostOf(url);
  if (!h) return [...flags, { key: "badurl", label: "Unparseable URL", weight: 20, evidence: url }];
  if (SHORTENERS.some((s) => h === s || h.endsWith("." + s))) flags.push({ key: "shortener", label: "URL shortener hides the real destination", weight: 20, evidence: h });
  if (RISKY_TLDS.some((t) => h.endsWith(t)) && !OFFICIAL_DOMAINS.some((d) => h === d || h.endsWith("." + d))) flags.push({ key: "tld", label: "High-abuse top-level domain", weight: 10, evidence: h });
  // lookalike: contains a brand name but is not the brand's domain
  for (const brand of ["okx", "devpost", "superteam", "github", "dorahacks", "gitcoin", "metamask", "phantom", "opengame"]) {
    const legit = OFFICIAL_DOMAINS.find((d) => d.startsWith(brand)) ?? `${brand}.com`;
    if (h.includes(brand) && !(h === legit || h.endsWith("." + legit) || (brand === "metamask" && h.endsWith("metamask.io")) || (brand === "phantom" && h.endsWith("phantom.com")) || (brand === "github" && h.endsWith("github.io")))) {
      flags.push({ key: "lookalike", label: `Lookalike domain imitating “${brand}”`, weight: 35, evidence: h });
      break;
    }
  }
  if (/xn--/.test(h)) flags.push({ key: "punycode", label: "Punycode (possible homograph) domain", weight: 30, evidence: h });
  return flags;
}
export function textFlags(text: string): ScamFlag[] {
  const out: ScamFlag[] = [];
  for (const r of TEXT_RULES) { const m = text.match(r.re); if (m) out.push({ key: r.key, label: r.label, weight: r.weight, evidence: m[0] }); }
  return out;
}
export function isOfficialSource(url: string) { const h = hostOf(url); return OFFICIAL_DOMAINS.some((d) => h === d || h.endsWith("." + d)); }

const DIFF_HOURS = { hackathon: 40, bounty: 10, issue: 8, grant: 30 } as const;
function difficulty(o: Opportunity): "easy" | "medium" | "hard" {
  const t = `${o.title} ${o.tags.join(" ")} ${o.description ?? ""}`.toLowerCase();
  if (/(audit|security|zk|circuit|protocol|compiler|kernel|rust|smart contract)/.test(t)) return "hard";
  if (/(thread|tweet|writing|article|meme|design|video|translation|feedback)/.test(t)) return "easy";
  return "medium";
}

export function analyze(o: Opportunity, now = new Date()): Analysis {
  const checks: Check[] = [];
  const hoursLeft = o.deadline ? (new Date(o.deadline).getTime() - now.getTime()) / 36e5 : null;
  checks.push({ key: "open", label: "Status open", pass: o.status === "open" ? true : o.status === "closed" ? false : null, detail: `Source reports: ${o.status}` });
  checks.push({ key: "deadline", label: "Deadline still ahead", pass: hoursLeft === null ? null : hoursLeft > 0, detail: o.deadline ? `${o.deadline} (${o.deadlinePrecision}${o.deadlinePrecision === "date-only" ? ", time zone not given by source" : ""})` : "No deadline published" });
  checks.push({ key: "prize", label: "Clear prize amount", pass: o.rewardUSD !== null && o.rewardUSD > 0 ? true : o.rewardText && /\d/.test(o.rewardText) ? null : false, detail: o.rewardText });
  checks.push({ key: "organizer", label: "Identified organizer", pass: o.organizer ? (o.organizerVerified === false ? null : true) : false, detail: o.organizer ? `${o.organizer}${o.organizerVerified ? " (platform-verified)" : o.organizerVerified === false ? " (not platform-verified)" : ""}` : "Unknown" });
  checks.push({ key: "official", label: "Listed on an official/known platform", pass: isOfficialSource(o.sourceUrl), detail: hostOf(o.sourceUrl) || "—" });
  checks.push({ key: "capital", label: "No capital / deposit required", pass: o.capitalRequired === null ? null : !o.capitalRequired, detail: o.capitalRequired ? "Requires capital" : o.capitalRequired === false ? "None detected" : "Unknown" });

  const flags = [...domainFlags(o.sourceUrl), ...textFlags([o.title, o.description ?? "", o.rewardText, ...o.requirements].join(" \n "))];
  if (o.rewardUSD !== null && o.kind === "bounty" && o.rewardUSD > 250000) flags.push({ key: "toogood", label: "Reward unusually high for a simple bounty", weight: 20, evidence: `$${o.rewardUSD}` });
  if (o.status === "open" && hoursLeft !== null && hoursLeft < 0) flags.push({ key: "stale", label: "Marked open but deadline has passed", weight: 15 });
  const risk = Math.min(100, flags.reduce((s, f) => s + f.weight, 0));
  const level = risk >= 60 ? "critical" : risk >= 35 ? "high" : risk >= 15 ? "medium" : "low";

  const diff = difficulty(o);
  const estHours = Math.round(DIFF_HOURS[o.kind] * (diff === "hard" ? 1.6 : diff === "easy" ? 0.6 : 1));
  let winProb: number | null = null;
  if (o.participants !== null) {
    const submissions = o.participantsKind === "registrations" ? Math.max(1, o.participants * 0.1) : Math.max(1, o.participants);
    const prizes = o.prizeCount ?? (o.kind === "bounty" ? 3 : 1);
    winProb = Math.min(0.9, prizes / (submissions + prizes));
  } else if (o.kind === "issue") winProb = 0.35;
  else if (o.prizeCount) winProb = Math.min(0.9, o.prizeCount / 60); // unknown field size: assume ~60 entries
  const avgPrize = o.rewardUSD !== null ? o.rewardUSD / Math.max(1, o.prizeCount ?? (o.kind === "bounty" ? 3 : 1)) : null;
  const expectedUSD = avgPrize !== null && winProb !== null ? Math.round(avgPrize * winProb) : null;
  const usdPerHour = expectedUSD !== null ? expectedUSD / estHours : null;
  const profitScore = usdPerHour === null ? 0 : Math.max(0, Math.min(100, Math.round((Math.log10(usdPerHour + 1) / Math.log10(201)) * 100)));

  const passCount = (k: string) => (checks.find((c) => c.key === k)?.pass === true ? 1 : checks.find((c) => c.key === k)?.pass === null ? 0.5 : 0);
  const vPts = Math.round(30 * (passCount("open") * 0.25 + passCount("deadline") * 0.25 + passCount("prize") * 0.25 + passCount("organizer") * 0.15 + passCount("official") * 0.1));
  const pPts = Math.round(35 * (profitScore / 100));
  const sPts = Math.round(20 * (1 - risk / 100));
  let fPts = 15;
  if (o.capitalRequired) fPts -= 10;
  if (hoursLeft !== null && hoursLeft > 0 && hoursLeft < estHours * 1.5) fPts -= 8; // too little time
  if (hoursLeft !== null && hoursLeft <= 0) fPts = 0;
  const score = Math.max(0, Math.min(100, vPts + pPts + sPts + fPts));

  const eligibleV2 = o.status === "open" && hoursLeft !== null && hoursLeft > 0 && o.rewardUSD !== null && o.rewardUSD > 0 && o.capitalRequired === false && risk < 35;
  const verification = checks.every((c) => c.pass === true) ? "verified" : checks.filter((c) => c.pass === false).length === 0 ? "partial" : "unverified";
  const reasons: string[] = [];
  if (expectedUSD !== null) reasons.push(`Expected value ≈ $${expectedUSD.toLocaleString("en-US")} for ~${estHours}h (${usdPerHour!.toFixed(1)} $/h)`);
  if (winProb !== null) reasons.push(`Estimated win probability ${(winProb * 100).toFixed(1)}% (heuristic)`);
  if (hoursLeft !== null) reasons.push(hoursLeft > 0 ? `${Math.floor(hoursLeft / 24)}d ${Math.floor(hoursLeft % 24)}h left` : "Deadline passed");
  if (flags.length) reasons.push(`Risk flags: ${flags.map((f) => f.label).join("; ")}`);
  if (!eligibleV2) reasons.push("Fails the GIO V2 gate (open + future deadline + clear prize + no capital + low risk)");
  return {
    id: o.id, checks, verification, scam: { risk, level, flags },
    profit: { score: profitScore, expectedUSD, estHours, usdPerHour, winProb, difficulty: diff },
    score, breakdown: { verification: vPts, profitability: pPts, safety: sPts, feasibility: fPts },
    eligibleV2, recommended: eligibleV2 && score >= 75, reasons, hoursLeft,
  };
}

/** Pick the single best opportunity. Returns null → "NO QUALIFYING OPPORTUNITY". */
export function recommend(items: { o: Opportunity; a: Analysis }[]) {
  const pool = items.filter((x) => !x.o.isDemo || items.every((y) => y.o.isDemo));
  const ranked = [...pool].sort((x, y) => y.a.score - x.a.score);
  const best = ranked.find((x) => x.a.recommended) ?? null;
  return { best, runnersUp: ranked.filter((x) => x !== best).slice(0, 3) };
}

/** Analyse a free-text listing pasted by the user (custom scam check). */
export function analyzeCustom(input: { title?: string; url?: string; text: string; rewardUSD?: number | null; deadline?: string | null }) {
  const o: Opportunity = {
    id: "custom", title: input.title || "Custom listing", source: "custom", sourceUrl: input.url || "", organizer: null, organizerVerified: null, kind: "bounty",
    rewardText: input.rewardUSD ? `$${input.rewardUSD}` : "Not stated", rewardUSD: input.rewardUSD ?? null, rewardToken: null, prizeCount: null,
    deadline: input.deadline || null, deadlinePrecision: input.deadline ? "exact" : "unknown", status: "unknown", participants: null, requirements: [],
    capitalRequired: /(deposit|fee|buy|purchase|stake|hold)\b/i.test(input.text) ? true : null, description: input.text, tags: [], isDemo: false, fetchedAt: new Date().toISOString(),
  };
  return analyze(o);
}
