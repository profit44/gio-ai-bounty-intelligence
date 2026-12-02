/** Optional LLM narrative for the recommendation. Server-side only; key never reaches the browser.
 *  Works with any OpenAI-compatible /chat/completions endpoint (LLM_API_URL, LLM_API_KEY, LLM_MODEL). */
export const llmConfigured = () => !!(process.env.LLM_API_URL && process.env.LLM_API_KEY && process.env.LLM_MODEL);
export async function llmExplain(facts: unknown, lang: "en" | "id") {
  if (!llmConfigured()) return null;
  const r = await fetch(`${process.env.LLM_API_URL!.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.LLM_API_KEY}` },
    body: JSON.stringify({
      model: process.env.LLM_MODEL,
      temperature: 0.2,
      max_tokens: 300,
      messages: [
        { role: "system", content: `You are GIO, a cautious bounty analyst. Use ONLY the JSON facts given. Never invent numbers, dates or links. Answer in ${lang === "id" ? "Indonesian" : "English"}, max 120 words, and end with the main risk.` },
        { role: "user", content: JSON.stringify(facts).slice(0, 6000) },
      ],
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!r.ok) throw new Error(`LLM HTTP ${r.status}`);
  const j = await r.json();
  return String(j.choices?.[0]?.message?.content ?? "").trim() || null;
}
