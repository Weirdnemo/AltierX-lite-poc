// Google retires Gemini models often, and new keys get a 404 on retired ones (gemini-2.5-flash is
// closed to new users). So we try a list of current models in order, then ask Google which models
// this key can use. The first model that works is remembered for later requests.
const BASE = process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com";
const FALLBACKS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.6-flash", "gemini-3.8-flash"];
let preferred: string | null = null;

type Result = { ok: true; text: string } | { ok: false; status: number; body: string };

async function call(model: string, key: string, system: string, prompt: string, maxTokens: number, signal: AbortSignal): Promise<Result> {
  const generationConfig: Record<string, unknown> = { maxOutputTokens: maxTokens };
  if (model.startsWith("gemini-2.5-flash")) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  } else {
    // Newer models may spend output tokens on hidden thinking; leave headroom so drafts are not cut short.
    generationConfig.maxOutputTokens = maxTokens + 4096;
  }
  const res = await fetch(`${BASE}/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig,
    }),
    signal,
  });
  if (!res.ok) return { ok: false, status: res.status, body: await res.text() };
  const data = await res.json();
  const parts: { text?: string }[] = data.candidates?.[0]?.content?.parts ?? [];
  const text = parts.map((p) => p.text ?? "").join("").trim();
  return { ok: true, text };
}

function fail(status: number, body: string): Error {
  console.error("LLM error", status, body.slice(0, 300));
  if (status === 429) return new Error("Your free Gemini quota is used up for now. Wait a minute or try tomorrow.");
  if ([400, 401, 403].includes(status) && /api key|api_key|permission|credentials|ACCESS_TOKEN_TYPE/i.test(body)) {
    return new Error("Gemini rejected your API key. Check it on the API key page.");
  }
  let detail = "";
  try { detail = JSON.parse(body)?.error?.message ?? ""; } catch { /* not JSON */ }
  return new Error(`Gemini returned an error (${status}). ${detail.slice(0, 160)}`.trim());
}

async function discover(key: string, tried: Set<string>, signal: AbortSignal): Promise<string[]> {
  const res = await fetch(`${BASE}/v1beta/models?pageSize=200`, { headers: { "x-goog-api-key": key }, signal });
  if (!res.ok) return [];
  const data = await res.json();
  const list: { name: string; supportedGenerationMethods?: string[] }[] = data.models ?? [];
  const ver = (n: string) => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) ?? [])[1] ?? "0");
  return list
    .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
    .map((m) => m.name.replace(/^models\//, ""))
    .filter((n) => /^gemini-\d+(\.\d+)?-flash(-lite)?$/.test(n) && !tried.has(n))
    .sort((a, b) => ver(b) - ver(a))
    .slice(0, 4);
}

export async function complete(key: string, system: string, prompt: string, maxTokens: number): Promise<string> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 55000);
  try {
    const tried = new Set<string>();
    const order = [preferred, process.env.GEMINI_MODEL, ...FALLBACKS].filter((m): m is string => Boolean(m));

    const attempt = async (models: string[]): Promise<string | null> => {
      for (const m of models) {
        if (tried.has(m)) continue;
        tried.add(m);
        const r = await call(m, key, system, prompt, maxTokens, ctrl.signal);
        if (r.ok) {
          if (!r.text) throw new Error("The language model returned no text. Try again.");
          preferred = m;
          return r.text;
        }
        if (r.status !== 404) throw fail(r.status, r.body);
        console.error("Model not available for this key:", m);
      }
      return null;
    };

    const first = await attempt(order);
    if (first) return first;
    const found = await attempt(await discover(key, tried, ctrl.signal));
    if (found) return found;
    throw new Error("No Gemini model is available for this key. Set GEMINI_MODEL to a model your key can use.");
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") {
      throw new Error("The request timed out. Try a narrower topic.");
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
