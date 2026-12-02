"use client";
import { useEffect, useState } from "react";
import type { dict, Lang } from "../lib/i18n";
import type { Analysis } from "../lib/types";
import { AnalysisView, toWIB } from "./App";

type T = (typeof dict)["en"];
const ox = (h: string, kind: "tx" | "address") => `https://www.oklink.com/x-layer/${kind}/${h}`;
async function getJSON(url: string, init?: RequestInit) { const r = await fetch(url, init); const j = await r.json(); if (!r.ok) throw new Error(j.error || r.statusText); return j; }

const SCAM_EXAMPLE = "🎁 OKX X Layer airdrop! Claim your 5,000 USDT reward now. Connect your wallet to claim and pay a small gas fee of 0.05 OKB. Only 50 spots left — act now! DM admin on Telegram if you have problems.";

export function VerifyPanel({ t }: { t: T }) {
  const [text, setText] = useState(""); const [url, setUrl] = useState(""); const [reward, setReward] = useState("");
  const [a, setA] = useState<Analysis | null>(null); const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true); setErr(null);
    try { setA(await getJSON("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, url: url || undefined, rewardUSD: reward ? Number(reward) : null }) })); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <div className="grid" style={{ gap: 14 }}>
      <div className="card">
        <h3>🛡️ {t.verify}</h3>
        <label>{t.pasteListing}</label><textarea value={text} onChange={(e) => setText(e.target.value)} data-testid="scam-text" />
        <div className="row2"><div><label>{t.urlOpt}</label><input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" data-testid="scam-url" /></div><div><label>{t.rewardOpt}</label><input value={reward} onChange={(e) => setReward(e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" /></div></div>
        <div className="row2" style={{ marginTop: 10 }}>
          <button className="btn primary" style={{ flex: "0 0 auto" }} onClick={run} disabled={busy || !text.trim()} data-testid="scam-run">{busy ? t.loading : t.analyze}</button>
          <button className="btn" style={{ flex: "0 0 auto" }} onClick={() => { setText(SCAM_EXAMPLE); setUrl("https://okx-xlayer-airdrop.xyz/claim"); setReward("5000"); }} data-testid="scam-example"><span className="pill demo">DEMO</span> Load scam example</button>
        </div>
        {err && <p className="err">{err}</p>}
      </div>
      {a && <div className="card" data-testid="scam-result"><AnalysisView a={a} t={t} /></div>}
    </div>
  );
}

export function XLayerPanel({ t }: { t: T }) {
  const [d, setD] = useState<any>(null); const [err, setErr] = useState<string | null>(null);
  const [proc, setProc] = useState("0"); const [circ, setCirc] = useState("1"); const [res, setRes] = useState<any>(null); const [busy, setBusy] = useState(false); const [verr, setVerr] = useState<string | null>(null);
  const load = () => getJSON("/api/xlayer").then(setD).catch((e) => setErr(e.message));
  useEffect(() => { load(); const i = setInterval(load, 20_000); return () => clearInterval(i); }, []);
  const verify = async () => { setBusy(true); setVerr(null); setRes(null); try { setRes(await getJSON(`/api/tapeout/verify?processor=${encodeURIComponent(proc.trim())}&circuit=${encodeURIComponent(circ.trim())}`)); } catch (e) { setVerr((e as Error).message); } finally { setBusy(false); } };
  return (
    <div className="grid" style={{ gap: 14 }}>
      {err && <div className="card err">{err}</div>}
      <div className="grid g4" data-testid="xlayer-kpis">
        <div className="card kpi"><div className="v">{d?.mainnet.chainId ?? "…"}</div><div className="l">X Layer mainnet chainId (live)</div></div>
        <div className="card kpi"><div className="v mono" style={{ fontSize: 20 }}>{d ? d.mainnet.block.toLocaleString("en-US") : "…"}</div><div className="l">Latest block · {d ? toWIB(d.mainnet.blockTime) : ""}</div></div>
        <div className="card kpi"><div className="v">{d ? d.mainnet.gasPriceGwei.toFixed(4) : "…"}</div><div className="l">Gas price (gwei, OKB)</div></div>
        <div className="card kpi"><div className="v" data-testid="cpu-count">{d?.tapeout.processorCount ?? "…"}</div><div className="l">TapeOut processors on X Layer (factory.cpuCount)</div></div>
      </div>
      <div className="grid g2">
        <div className="card">
          <h3>🔬 TapeOut circuit verifier (X Layer mainnet)</h3>
          <p className="small muted">Checks a claimed TapeOut project on-chain: processor created by the official factory (isCPU), circuit NFT exists (ownerOf), its ERC-6551 container is opened, and whether its DeWEB site is live. Use it to verify hackathon/bounty claims and sponsor identities.</p>
          <div className="row2"><div><label>{t.procLabel}</label><input value={proc} onChange={(e) => setProc(e.target.value)} data-testid="proc" /></div><div><label>{t.circuitLabel}</label><input value={circ} onChange={(e) => setCirc(e.target.value)} data-testid="circ" /></div></div>
          <button className="btn primary" style={{ marginTop: 10 }} onClick={verify} disabled={busy} data-testid="verify-circuit">{busy ? t.loading : t.verifyCircuit}</button>
          {verr && <p className="err">{verr}</p>}
          {res && (<div data-testid="circuit-result" style={{ marginTop: 10 }}>
            <span className={`pill ${res.verdict === "verified" ? "verified" : res.verdict === "partial" ? "partial" : "unverified"}`}>{res.verdict}</span> <span className="small muted">@ block {res.block}</span>
            <table className="small"><tbody>
              <tr><td>Processor</td><td className="mono">{res.processorAddress ? <a href={ox(res.processorAddress, "address")} target="_blank" rel="noreferrer">{res.processorAddress}</a> : "—"}</td></tr>
              <tr><td>Official factory processor</td><td>{res.isTapeOutProcessor ? "✓" : "✗"}</td></tr>
              <tr><td>Processor name</td><td>{res.processorName ?? "—"}</td></tr>
              <tr><td>Circuit owner</td><td className="mono">{res.circuitOwner ? <a href={ox(res.circuitOwner, "address")} target="_blank" rel="noreferrer">{res.circuitOwner}</a> : "—"}</td></tr>
              <tr><td>Container (ERC-6551)</td><td className="mono">{res.container ?? "—"}</td></tr>
              <tr><td>Container opened</td><td>{res.containerOpened === null ? "—" : res.containerOpened ? "✓" : "✗"}</td></tr>
              <tr><td>DeWEB live</td><td>{res.dewebLive === null ? "—" : res.dewebLive ? "✓" : "✗"}</td></tr>
              <tr><td>On-chain name</td><td className="mono">{res.tapeName ?? "—"}</td></tr>
            </tbody></table>
            {res.notes?.map((n: string) => <div key={n} className="small err">{n}</div>)}
          </div>)}
        </div>
        <div className="card">
          <h3>🧩 Latest TapeOut processors (live)</h3>
          <table className="small"><thead><tr><th>#</th><th>Name</th><th>Address</th></tr></thead><tbody>
            {d?.tapeout.latest.map((p: any) => (<tr key={p.index} className="row" onClick={() => { setProc(String(p.index)); setCirc("1"); }}><td>{p.index}</td><td>{p.name ?? "—"}</td><td className="mono"><a href={ox(p.address, "address")} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>{p.address.slice(0, 10)}…{p.address.slice(-6)}</a></td></tr>))}
          </tbody></table>
          <p className="small muted">Factory <a className="mono" href={ox("0x1f09daefa827f02cbb40967cc91b259763760761", "address")} target="_blank" rel="noreferrer">0x1f09…0761</a> · source: TapeKit kernel config (MIT). Click a row to verify it.</p>
          <h3 style={{ marginTop: 12 }}>📜 GIO registry contract</h3>
          <p className="small">{d?.registry.mainnet ? <>Mainnet: <span className="mono">{d.registry.mainnet}</span></> : d?.registry.testnet ? <>Testnet (1952): <a className="mono" href={`https://www.oklink.com/x-layer-testnet/address/${d.registry.testnet}`} target="_blank" rel="noreferrer">{d.registry.testnet}</a></> : <span className="muted">GioBountyRegistry.sol is compiled and unit-tested; not deployed yet (needs testnet OKB from the official faucet, or owner approval for a mainnet deploy).</span>}</p>
          <p className="small muted">Testnet RPC chainId: {d?.testnet.chainId ?? "—"} · block {d?.testnet.block?.toLocaleString("en-US") ?? "—"}</p>
        </div>
      </div>
    </div>
  );
}

export function TrackerPanel({ t }: { t: T }) {
  const [hash, setHash] = useState(""); const [addr, setAddr] = useState(""); const [tx, setTx] = useState<any>(null); const [w, setW] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState<string | null>(null); const [note, setNote] = useState<string | null>(null);
  const go = async (k: string, fn: () => Promise<void>) => { setBusy(k); setErr(null); try { await fn(); } catch (e) { setErr((e as Error).message); } finally { setBusy(null); } };
  return (
    <div className="grid" style={{ gap: 14 }}>
      <div className="card">
        <h3>💸 {t.tracker}</h3>
        <p className="small muted">Paste the payout tx hash a sponsor gives you. GIO reads the receipt from X Layer mainnet and decodes every stablecoin transfer (USDT, USD₮0, USDG), so “we paid you” claims can be checked by anyone.</p>
        <label>{t.txLabel}</label><input className="mono" value={hash} onChange={(e) => setHash(e.target.value.trim())} placeholder="0x…" data-testid="tx-hash" />
        <div className="row2" style={{ marginTop: 10 }}>
          <button className="btn primary" style={{ flex: "0 0 auto" }} disabled={!!busy || !hash} onClick={() => go("tx", async () => setTx(await getJSON(`/api/rewards/tx?hash=${hash}`)))} data-testid="tx-run">{busy === "tx" ? t.loading : t.verifyTx}</button>
          <button className="btn" style={{ flex: "0 0 auto" }} disabled={!!busy} onClick={() => go("sample", async () => { const j = await getJSON("/api/rewards/sample"); if (j.sample) { setHash(j.sample.tx); setAddr(j.sample.to); setNote(j.note); } })} data-testid="tx-sample">{busy === "sample" ? t.loading : t.sample}</button>
        </div>
        {note && <p className="small" style={{ color: "#ffb547" }}>{note}</p>}
        {err && <p className="err">{err}</p>}
        {tx && (<div data-testid="tx-result" style={{ marginTop: 10 }}>
          <span className={`pill ${tx.status === "success" ? "ok" : "bad"}`}>{tx.status}</span> <span className="small">block {tx.blockNumber} · {tx.confirmations} confirmations · {toWIB(tx.timestamp)}</span>
          <div className="small mono">from {tx.from} → {tx.to} · {tx.nativeValueOKB} OKB · <a href={ox(tx.hash, "tx")} target="_blank" rel="noreferrer">OKLink ↗</a></div>
          <table className="small"><thead><tr><th>Token</th><th>Amount</th><th>From</th><th>To</th></tr></thead><tbody>{tx.transfers.map((x: any, i: number) => (<tr key={i}><td>{x.symbol}{x.known ? " ✓" : ""}</td><td>{x.amount}</td><td className="mono">{x.from.slice(0, 8)}…</td><td className="mono">{x.to.slice(0, 8)}…</td></tr>))}{tx.transfers.length === 0 && <tr><td colSpan={4} className="muted">No ERC-20 transfers in this tx</td></tr>}</tbody></table>
        </div>)}
      </div>
      <div className="card">
        <h3>👛 {t.addrLabel}</h3>
        <input className="mono" value={addr} onChange={(e) => setAddr(e.target.value.trim())} placeholder="0x…" data-testid="addr" />
        <button className="btn primary" style={{ marginTop: 10 }} disabled={!!busy || !addr} onClick={() => go("w", async () => setW(await getJSON(`/api/rewards/address?address=${addr}&blocks=600`)))} data-testid="addr-run">{busy === "w" ? t.loading : t.watch}</button>
        {w && (<div data-testid="addr-result" style={{ marginTop: 10 }}>
          <div className="row2">{w.balances.map((b: any) => <div key={b.symbol} className="card kpi" style={{ padding: 10 }}><div className="v" style={{ fontSize: 16 }}>{Number(b.amount).toLocaleString("en-US", { maximumFractionDigits: 4 })}</div><div className="l">{b.symbol}</div></div>)}</div>
          <p className="small muted">{w.isContract ? "Contract" : "EOA"} · scanned last {w.scannedBlocks} blocks (public RPC limit 100 blocks per log query) up to #{w.latestBlock}</p>
          <table className="small"><thead><tr><th>Dir</th><th>Amount</th><th>Counterparty</th><th>Tx</th></tr></thead><tbody>{w.transfers.map((x: any) => (<tr key={x.tx + x.direction + x.amount}><td>{x.direction === "in" ? "⬇ in" : "⬆ out"}</td><td>{x.amount} {x.symbol}</td><td className="mono">{(x.direction === "in" ? x.from : x.to).slice(0, 10)}…</td><td className="mono"><a href={ox(x.tx, "tx")} target="_blank" rel="noreferrer">{x.tx.slice(0, 10)}…</a></td></tr>))}{w.transfers.length === 0 && <tr><td colSpan={4} className="muted">No stablecoin transfers in the scanned window</td></tr>}</tbody></table>
        </div>)}
      </div>
    </div>
  );
}

export function AboutPanel({ lang }: { lang: Lang }) {
  const en = lang === "en";
  return (
    <div className="card small" style={{ lineHeight: 1.7 }}>
      <h3>{en ? "How GIO works" : "Cara kerja GIO"}</h3>
      <ol>
        <li><b>Discovery</b> — {en ? "live pulls from official public APIs (Devpost hackathons, Superteam Earn listings, GitHub 💎 Bounty issues) plus hand-verified official pages (X Layer Build X)." : "mengambil langsung dari API publik resmi (hackathon Devpost, listing Superteam Earn, issue GitHub 💎 Bounty) plus halaman resmi yang dicek manual (X Layer Build X)."}</li>
        <li><b>Reward verification</b> — {en ? "6 checks: open status, future deadline, clear prize, identified organizer, official platform, no capital." : "6 cek: status buka, tenggat di depan, hadiah jelas, penyelenggara jelas, platform resmi, tanpa modal."}</li>
        <li><b>Scam detector</b> — {en ? "explainable rules: seed-phrase requests, deposits/fees, token purchase, connect-to-claim, guaranteed returns, urgency, DM funnels, referral quotas, lookalike/punycode/shortener domains." : "aturan yang bisa dijelaskan: minta seed phrase, deposit/biaya, beli token, connect-to-claim, janji untung, desakan waktu, diarahkan ke DM, kuota referral, domain tiruan/punycode/pemendek URL."}</li>
        <li><b>Profitability</b> — {en ? "expected value = average prize × estimated win probability, divided by estimated hours." : "nilai harapan = rata-rata hadiah × perkiraan peluang menang, dibagi perkiraan jam kerja."}</li>
        <li><b>X Layer × TapeOut</b> — {en ? "live reads of the TapeOut processor factory, circuits, containers and DeWEB status on X Layer mainnet; payout verification from X Layer receipts; GioBountyRegistry contract for on-chain attestations." : "membaca langsung factory processor TapeOut, sirkuit, container dan status DeWEB di mainnet X Layer; verifikasi pembayaran dari receipt X Layer; kontrak GioBountyRegistry untuk atestasi on-chain."}</li>
        <li><b>AI recommendation</b> — {en ? "one best pick that passes the V2 gate with score ≥ 75, else an explicit NO QUALIFYING OPPORTUNITY. Optional LLM narrative (server-side key) restricted to the computed facts." : "satu pilihan terbaik yang lolos gerbang V2 dengan skor ≥ 75; kalau tidak ada, tampil TIDAK ADA PELUANG YANG LAYAK. Narasi LLM opsional (key di server) hanya dari fakta yang dihitung."}</li>
      </ol>
      <h3>{en ? "Limits (honest)" : "Keterbatasan (jujur)"}</h3>
      <ul>
        <li>{en ? "Win probability and hours are heuristics, not predictions." : "Peluang menang dan jam kerja adalah heuristik, bukan prediksi."}</li>
        <li>{en ? "Devpost list API gives the end date only (no time zone) — shown as date-only." : "API daftar Devpost hanya memberi tanggal akhir (tanpa zona waktu) — ditandai date-only."}</li>
        <li>{en ? "Public X Layer RPC limits log queries to 100 blocks, so wallet history scans are short windows." : "RPC publik X Layer membatasi query log 100 blok, jadi riwayat wallet hanya jendela pendek."}</li>
        <li>{en ? "Not financial advice. GIO never asks for keys and never sends transactions." : "Bukan nasihat keuangan. GIO tidak pernah meminta key dan tidak pernah mengirim transaksi."}</li>
      </ul>
    </div>
  );
}
