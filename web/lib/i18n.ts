export type Lang = "en" | "id";
const en = {
  tagline: "Find Opportunities. Verify Rewards. Execute Smarter.",
  dashboard: "Dashboard", discover: "Discover", verify: "Verify & Scam Check", xlayer: "X Layer · TapeOut", tracker: "Reward Tracker", about: "About",
  demoMode: "Demo mode", demoBanner: "DEMO MODE — fictional sample data for demonstration only. Nothing here is a real listing or transaction.",
  liveBanner: "LIVE — listings fetched now from official public sources; chain data read now from X Layer mainnet.",
  open: "Open opportunities", recommended: "Recommended (≥75)", highRisk: "High / critical risk", pool: "Open reward pool (USD)",
  bestPick: "AI Recommendation", noPick: "NO QUALIFYING OPPORTUNITY — nothing passes the V2 gate with score ≥ 75.",
  score: "Score", risk: "Risk", deadline: "Deadline", reward: "Reward", source: "Source", status: "Verification",
  byScore: "Score distribution", byRisk: "Risk levels", bySource: "Listings by source", sources: "Data sources",
  search: "Search title, organizer, tag…", onlyRec: "Only recommended", hideExpired: "Hide expired", details: "Details", close: "Close",
  checks: "Verification checks", flags: "Scam / risk flags", profit: "Profitability", ev: "Expected value", hours: "Est. hours", perHour: "$ / hour", winProb: "Win probability",
  pasteListing: "Paste a bounty / airdrop / competition text", urlOpt: "Listing URL (optional)", rewardOpt: "Reward in USD (optional)", analyze: "Analyze",
  procLabel: "Processor (index or 0x address)", circuitLabel: "Circuit #ID", verifyCircuit: "Verify on X Layer",
  txLabel: "Payout transaction hash (X Layer mainnet)", verifyTx: "Verify payout", addrLabel: "Payer / recipient wallet (X Layer)", watch: "Read wallet",
  sample: "Load a real recent USD₮0 transfer (sample input, not a payout)", loading: "Loading…", none: "None", explain: "Explain with LLM",
  llmOff: "LLM narrative not configured (server env LLM_API_*). Showing the rule-based explanation.",
  hoursLeft: "left", expired: "expired", unknown: "unknown", yes: "yes", no: "no",
};
const id: typeof en = {
  tagline: "Temukan Peluang. Verifikasi Hadiah. Eksekusi Lebih Cerdas.",
  dashboard: "Dasbor", discover: "Cari Peluang", verify: "Verifikasi & Cek Scam", xlayer: "X Layer · TapeOut", tracker: "Pelacak Hadiah", about: "Tentang",
  demoMode: "Mode demo", demoBanner: "MODE DEMO — data contoh fiktif khusus demonstrasi. Tidak ada listing atau transaksi nyata di sini.",
  liveBanner: "LIVE — listing diambil sekarang dari sumber publik resmi; data chain dibaca sekarang dari mainnet X Layer.",
  open: "Peluang aktif", recommended: "Direkomendasikan (≥75)", highRisk: "Risiko tinggi / kritis", pool: "Total hadiah aktif (USD)",
  bestPick: "Rekomendasi AI", noPick: "TIDAK ADA PELUANG YANG LAYAK — tidak ada yang lolos gerbang V2 dengan skor ≥ 75.",
  score: "Skor", risk: "Risiko", deadline: "Tenggat", reward: "Hadiah", source: "Sumber", status: "Verifikasi",
  byScore: "Sebaran skor", byRisk: "Tingkat risiko", bySource: "Listing per sumber", sources: "Sumber data",
  search: "Cari judul, penyelenggara, tag…", onlyRec: "Hanya yang direkomendasikan", hideExpired: "Sembunyikan yang lewat", details: "Detail", close: "Tutup",
  checks: "Pemeriksaan verifikasi", flags: "Tanda scam / risiko", profit: "Profitabilitas", ev: "Nilai harapan", hours: "Perkiraan jam", perHour: "$ / jam", winProb: "Peluang menang",
  pasteListing: "Tempel teks bounty / airdrop / kompetisi", urlOpt: "URL listing (opsional)", rewardOpt: "Hadiah dalam USD (opsional)", analyze: "Analisis",
  procLabel: "Processor (nomor atau alamat 0x)", circuitLabel: "#ID sirkuit", verifyCircuit: "Verifikasi di X Layer",
  txLabel: "Hash transaksi pembayaran (mainnet X Layer)", verifyTx: "Verifikasi pembayaran", addrLabel: "Wallet pembayar / penerima (X Layer)", watch: "Baca wallet",
  sample: "Muat transfer USD₮0 nyata terbaru (contoh input, bukan pembayaran bounty)", loading: "Memuat…", none: "Tidak ada", explain: "Jelaskan dengan LLM",
  llmOff: "Narasi LLM belum dikonfigurasi (env server LLM_API_*). Menampilkan penjelasan berbasis aturan.",
  hoursLeft: "lagi", expired: "lewat", unknown: "tidak diketahui", yes: "ya", no: "tidak",
};
export const dict = { en, id };
export type Dict = typeof en;
