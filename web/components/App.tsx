"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { dict, type Lang } from "../lib/i18n";
import type { Analysis, Opportunity } from "../lib/types";
import { VerifyPanel, XLayerPanel, TrackerPanel, AboutPanel } from "./Panels";

type Item = { o: Opportunity; a: Analysis };
type Data = { demo: boolean; generatedAt: string; sources: { name: string; ok: boolean; count: number; error?: string; url?: string }[]; stats: any; recommendation: { id: string } | null; runnersUp: string[]; items: Item[] };
const TABS = ["dashboard", "discover", "verify", "xlayer", "tracker", "about"] as const;
type Tab = (typeof TABS)[number];
const RISK_COLORS: Record<string, string> = { low: "#3ddc97", medium: "#ffb547", high: "#ff8a5d", critical: "#ff5d6c" };
const SRC_COLORS = ["#7cf0c5", "#6aa8ff", "#b388ff", "#ffb547", "#c084fc"];

export const scoreClass = (s: number) => (s >= 75 ? "hi" : s >= 50 ? "mid" : "lo");
export function fmtLeft(h: number | null, t: (typeof dict)["en"]) {
  if (h === null) return t.unknown;
  if (h <= 0) return t.expired;
  return h >= 48 ? `${Math.floor(h / 24)}d ${t.hoursLeft}` : `${Math.floor(h)}h ${t.hoursLeft}`;
}
export const toWIB = (iso: string | null) => (iso ? new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" }) + " WIB" : "—");

export default function App() {
  const [lang, setLang] = useState<Lang>("en");
  const [tab, setTab] = useState<Tab>("dashboard");
  const [demo, setDemo] = useState(false);
  const [data, setData] = useState<Data | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sel, setSel] = useState<Item | null>(null);
  const t = dict[lang];

  const load = useCallback(async (d: boolean) => {
    setLoading(true); setErr(null);
    try {
      const r = await fetch(`/api/opportunities${d ? "?demo=1" : ""}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || r.statusText);
      setData(j);
    } catch (e) { setErr((e as Error).message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(demo); }, [demo, load]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  return (
    <div className="wrap">
      <header className="top">
        <div className="brand"><div className="logo">G</div><div><h1>GIO AI Bounty Intelligence</h1><p>{t.tagline}</p></div></div>
        <div className="controls">
          <button className={`btn ${demo ? "on" : ""}`} onClick={() => setDemo(!demo)} data-testid="demo-toggle">{t.demoMode}: {demo ? "ON" : "OFF"}</button>
          <button className="btn" onClick={() => setLang(lang === "en" ? "id" : "en")} data-testid="lang-toggle">{lang === "en" ? "🇮🇩 Bahasa Indonesia" : "🇬🇧 English"}</button>
          <button className="btn primary" onClick={() => load(demo)} disabled={loading}>{loading ? t.loading : "↻ Refresh"}</button>
        </div>
      </header>
      <nav className="tabs">{TABS.map((k) => (<button key={k} className={`btn ${tab === k ? "on" : ""}`} onClick={() => setTab(k)} data-testid={`tab-${k}`}>{t[k]}</button>))}</nav>
      <div className={`banner ${demo ? "demo" : "live"}`} data-testid="mode-banner">{demo ? t.demoBanner : t.liveBanner}</div>
      {err && <div className="card err">Error: {err}</div>}
      {tab === "dashboard" && <Dashboard data={data} t={t} onOpen={setSel} />}
      {tab === "discover" && <Discover data={data} t={t} onOpen={setSel} />}
      {tab === "verify" && <VerifyPanel t={t} />}
      {tab === "xlayer" && <XLayerPanel t={t} />}
      {tab === "tracker" && <TrackerPanel t={t} />}
      {tab === "about" && <AboutPanel lang={lang} />}
      {sel && <Detail item={sel} t={t} lang={lang} onClose={() => setSel(null)} />}
      <footer>GIO AI Bounty Intelligence · X Layer (chain 196) × TapeOut · {data ? `generated ${toWIB(data.generatedAt)}` : ""} · Not financial advice.</footer>
    </div>
  );
}

function Dashboard({ data, t, onOpen }: { data: Data | null; t: (typeof dict)["en"]; onOpen: (i: Item) => void }) {
  if (!data) return <div className="card">{t.loading}</div>;
  const best = data.recommendation ? data.items.find((x) => x.o.id === data.recommendation!.id) : null;
  const s = data.stats;
  const upcoming = data.items.filter((x) => x.a.hoursLeft !== null && x.a.hoursLeft > 0).sort((a, b) => a.a.hoursLeft! - b.a.hoursLeft!).slice(0, 6);
  return (
    <div className="grid" style={{ gap: 14 }}>
      <div className="grid g4">
        <Kpi v={s.open} l={t.open} /><Kpi v={s.recommended} l={t.recommended} /><Kpi v={s.highRisk} l={t.highRisk} /><Kpi v={`$${s.totalRewardUSD.toLocaleString("en-US")}`} l={t.pool} />
      </div>
      <div className="card rec" data-testid="recommendation">
        <h3>🧠 {t.bestPick}</h3>
        {best ? (<>
          <h2>{best.o.isDemo && <span className="pill demo">DEMO</span>}{best.o.title}</h2>
          <div className="row2" style={{ alignItems: "flex-start" }}>
            <div><span className={`score ${scoreClass(best.a.score)}`} style={{ fontSize: 34 }}>{best.a.score}</span><span className="muted">/100</span></div>
            <div className="small"><b>{t.reward}:</b> {best.o.rewardText}<br /><b>{t.deadline}:</b> {toWIB(best.o.deadline)} ({fmtLeft(best.a.hoursLeft, t)})<br /><b>{t.source}:</b> <a href={best.o.sourceUrl} target="_blank" rel="noreferrer noopener">{best.o.sourceUrl}</a></div>
            <div className="small">{best.a.reasons.slice(0, 3).map((r) => <div key={r}>• {r}</div>)}</div>
          </div>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => onOpen(best)}>{t.details} →</button>
        </>) : <h2 data-testid="no-pick">{t.noPick}</h2>}
      </div>
      <div className="grid g3">
        <div className="card"><h3>{t.byScore}</h3><div style={{ height: 200 }}><ResponsiveContainer><BarChart data={s.scoreBuckets}><XAxis dataKey="range" stroke="#8a96ad" fontSize={11} /><YAxis allowDecimals={false} stroke="#8a96ad" fontSize={11} width={28} /><Tooltip contentStyle={{ background: "#0e121c", border: "1px solid #1f2a3d" }} /><Bar isAnimationActive={false} dataKey="count" radius={[6, 6, 0, 0]}>{s.scoreBuckets.map((b: any, i: number) => <Cell key={i} fill={i >= 4 ? "#3ddc97" : i >= 3 ? "#ffb547" : "#6aa8ff"} />)}</Bar></BarChart></ResponsiveContainer></div></div>
        <div className="card"><h3>{t.byRisk}</h3><div style={{ height: 200 }}><ResponsiveContainer><PieChart><Pie isAnimationActive={false} data={s.byRisk.filter((r: any) => r.count)} dataKey="count" nameKey="level" innerRadius={45} outerRadius={75} label={({ level, count }: any) => `${level} ${count}`} fontSize={11}>{s.byRisk.filter((r: any) => r.count).map((r: any) => <Cell key={r.level} fill={RISK_COLORS[r.level]} />)}</Pie><Tooltip contentStyle={{ background: "#0e121c", border: "1px solid #1f2a3d" }} /></PieChart></ResponsiveContainer></div></div>
        <div className="card"><h3>{t.bySource}</h3><div style={{ height: 200 }}><ResponsiveContainer><BarChart data={s.bySource} layout="vertical"><XAxis type="number" allowDecimals={false} stroke="#8a96ad" fontSize={11} /><YAxis type="category" dataKey="name" stroke="#8a96ad" fontSize={11} width={70} /><Tooltip contentStyle={{ background: "#0e121c", border: "1px solid #1f2a3d" }} /><Bar isAnimationActive={false} dataKey="count" radius={[0, 6, 6, 0]}>{s.bySource.map((_: any, i: number) => <Cell key={i} fill={SRC_COLORS[i % SRC_COLORS.length]} />)}</Bar></BarChart></ResponsiveContainer></div></div>
      </div>
      <div className="grid g2">
        <div className="card"><h3>⏰ {t.deadline}</h3><table><tbody>{upcoming.map((x) => (<tr key={x.o.id} className="row" onClick={() => onOpen(x)}><td>{x.o.isDemo && <span className="pill demo">DEMO</span>}{x.o.title}</td><td className="small">{fmtLeft(x.a.hoursLeft, t)}</td><td><span className={`score ${scoreClass(x.a.score)}`}>{x.a.score}</span></td></tr>))}</tbody></table></div>
        <div className="card"><h3>{t.sources}</h3><table><tbody>{data.sources.map((s) => (<tr key={s.name}><td>{s.url ? <a href={s.url} target="_blank" rel="noreferrer noopener">{s.name}</a> : s.name}</td><td><span className={`pill ${s.ok ? "ok" : "bad"}`}>{s.ok ? "OK" : "ERROR"}</span></td><td>{s.count}</td><td className="small muted">{s.error ?? ""}</td></tr>))}</tbody></table></div>
      </div>
    </div>
  );
}
function Kpi({ v, l }: { v: any; l: string }) { return <div className="card kpi"><div className="v">{v}</div><div className="l">{l}</div></div>; }

function Discover({ data, t, onOpen }: { data: Data | null; t: (typeof dict)["en"]; onOpen: (i: Item) => void }) {
  const [q, setQ] = useState(""); const [onlyRec, setOnlyRec] = useState(false); const [hideExp, setHideExp] = useState(true); const [src, setSrc] = useState("all");
  const rows = useMemo(() => (data?.items ?? []).filter((x) => {
    const hay = `${x.o.title} ${x.o.organizer ?? ""} ${x.o.tags.join(" ")}`.toLowerCase();
    return (!q || hay.includes(q.toLowerCase())) && (!onlyRec || x.a.recommended) && (!hideExp || x.a.hoursLeft === null || x.a.hoursLeft > 0) && (src === "all" || x.o.source === src);
  }), [data, q, onlyRec, hideExp, src]);
  if (!data) return <div className="card">{t.loading}</div>;
  return (
    <div className="card">
      <div className="row2" style={{ marginBottom: 10 }}>
        <input placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} data-testid="search" />
        <select value={src} onChange={(e) => setSrc(e.target.value)} style={{ flex: "0 1 160px" }}><option value="all">all sources</option>{[...new Set(data.items.map((x) => x.o.source))].map((s) => <option key={s}>{s}</option>)}</select>
        <button className={`btn ${onlyRec ? "on" : ""}`} style={{ flex: "0 0 auto" }} onClick={() => setOnlyRec(!onlyRec)}>{t.onlyRec}</button>
        <button className={`btn ${hideExp ? "on" : ""}`} style={{ flex: "0 0 auto" }} onClick={() => setHideExp(!hideExp)}>{t.hideExpired}</button>
      </div>
      <div className="small muted" style={{ marginBottom: 6 }}>{rows.length} / {data.items.length}</div>
      <div className="tablewrap"><table data-testid="opps-table"><thead><tr><th>Title</th><th>{t.reward}</th><th className="hide-sm">{t.deadline}</th><th>{t.risk}</th><th className="hide-sm">{t.status}</th><th>{t.score}</th></tr></thead>
        <tbody>{rows.map((x) => (<tr key={x.o.id} className="row" onClick={() => onOpen(x)}>
          <td>{x.o.isDemo && <span className="pill demo">DEMO</span>}<span className="pill">{x.o.source}</span> {x.o.title}<div className="small muted">{x.o.organizer ?? "—"}</div></td>
          <td className="small">{x.o.rewardText}</td>
          <td className="small hide-sm">{toWIB(x.o.deadline)}<div className="muted">{fmtLeft(x.a.hoursLeft, t)}</div></td>
          <td><span className={`pill ${x.a.scam.level}`}>{x.a.scam.level}</span></td>
          <td className="hide-sm"><span className={`pill ${x.a.verification}`}>{x.a.verification}</span></td>
          <td><span className={`score ${scoreClass(x.a.score)}`}>{x.a.score}</span>{x.a.recommended && " ⭐"}</td>
        </tr>))}</tbody></table></div>
    </div>
  );
}

export function AnalysisView({ a, t }: { a: Analysis; t: (typeof dict)["en"] }) {
  return (
    <div className="grid g2">
      <div><h3>{t.checks}</h3><ul className="checks">{a.checks.map((c) => (<li key={c.key}><span className={`ic ${c.pass === true ? "t" : c.pass === false ? "f" : "n"}`}>{c.pass === true ? "✓" : c.pass === false ? "✗" : "?"}</span><div><b>{c.label}</b><div className="small muted">{c.detail}</div></div></li>))}</ul></div>
      <div>
        <h3>{t.flags} <span className={`pill ${a.scam.level}`}>{a.scam.level} · {a.scam.risk}/100</span></h3>
        {a.scam.flags.length === 0 ? <div className="small muted">{t.none}</div> : <ul className="checks">{a.scam.flags.map((f) => (<li key={f.key}><span className="ic f">!</span><div><b>{f.label}</b> <span className="muted small">+{f.weight}</span>{f.evidence && <div className="small mono muted">“{f.evidence}”</div>}</div></li>))}</ul>}
        <h3 style={{ marginTop: 14 }}>{t.profit}</h3>
        <div className="small">{t.ev}: <b>{a.profit.expectedUSD === null ? "—" : `$${a.profit.expectedUSD.toLocaleString("en-US")}`}</b> · {t.hours}: <b>{a.profit.estHours}</b> · {t.perHour}: <b>{a.profit.usdPerHour === null ? "—" : a.profit.usdPerHour.toFixed(1)}</b> · {t.winProb}: <b>{a.profit.winProb === null ? "—" : `${(a.profit.winProb * 100).toFixed(1)}%`}</b> · {a.profit.difficulty}</div>
        <h3 style={{ marginTop: 14 }}>{t.score}: <span className={`score ${scoreClass(a.score)}`}>{a.score}</span>/100</h3>
        {Object.entries(a.breakdown).map(([k, v]) => { const max = { verification: 30, profitability: 35, safety: 20, feasibility: 15 }[k]!; return (<div key={k} className="small" style={{ marginBottom: 6 }}>{k} {v}/{max}<div className="bar"><i style={{ width: `${(v / max) * 100}%` }} /></div></div>); })}
      </div>
    </div>
  );
}

function Detail({ item, t, lang, onClose }: { item: Item; t: (typeof dict)["en"]; lang: Lang; onClose: () => void }) {
  const [llm, setLlm] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const explain = async () => {
    setBusy(true);
    try { const r = await fetch("/api/explain", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang, facts: { listing: item.o, analysis: item.a } }) }); const j = await r.json(); setLlm(j.configured ? j.text || j.error : t.llmOff); } catch (e) { setLlm((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <div className="modal" onClick={onClose}><div className="card" onClick={(e) => e.stopPropagation()} data-testid="detail">
      <div className="row2" style={{ justifyContent: "space-between" }}><h2 style={{ margin: 0, flex: "1 1 auto" }}>{item.o.isDemo && <span className="pill demo">DEMO</span>}{item.o.title}</h2><button className="btn" style={{ flex: "0 0 auto" }} onClick={onClose}>{t.close}</button></div>
      <p className="small"><a href={item.o.sourceUrl} target="_blank" rel="noreferrer noopener">{item.o.sourceUrl}</a> · {item.o.organizer ?? "—"} · {item.o.rewardText} · {toWIB(item.o.deadline)}</p>
      {item.o.requirements.length > 0 && <ul className="small">{item.o.requirements.map((r) => <li key={r}>{r}</li>)}</ul>}
      {item.o.description && <p className="small muted">{item.o.description}</p>}
      <AnalysisView a={item.a} t={t} />
      <div style={{ marginTop: 12 }}><div className="small">{item.a.reasons.map((r) => <div key={r}>• {r}</div>)}</div>
        <button className="btn" style={{ marginTop: 8 }} onClick={explain} disabled={busy}>{busy ? t.loading : t.explain}</button>{llm && <p className="small">{llm}</p>}</div>
    </div></div>
  );
}
