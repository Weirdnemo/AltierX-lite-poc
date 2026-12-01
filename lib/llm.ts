export async function complete(system: string, prompt: string, maxTokens: number): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("The server has no GEMINI_API_KEY set.");

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const base = process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com";

  const generationConfig: Record<string, unknown> = { maxOutputTokens: maxTokens };
  // 2.5 models spend output tokens on hidden "thinking"; turn it off so drafts are not cut short.
  if (model.startsWith("gemini-2.5-flash")) generationConfig.thinkingConfig = { thinkingBudget: 0 };

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 55000);
  try {
    const res = await fetch(`${base}/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig,
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) {
      console.error("LLM error", res.status, await res.text());
      if (res.status === 429) throw new Error("The free Gemini quota is used up for now. Wait a minute or try tomorrow.");
      throw new Error(`The language model returned an error (${res.status}). Try again.`);
    }
    const data = await res.json();
    const parts: { text?: string }[] = data.candidates?.[0]?.content?.parts ?? [];
    const text = parts.map((p) => p.text ?? "").join("").trim();
    if (!text) throw new Error("The language model returned no text. Try again.");
    return text;
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") {
      throw new Error("The request timed out. Try a narrower topic.");
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
