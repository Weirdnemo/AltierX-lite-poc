"use client";

import { useEffect, useState } from "react";
import { clearKey, getKey, setKey } from "@/lib/key";

export default function KeyBox() {
  const [value, setValue] = useState("");
  const [saved, setSaved] = useState(false);
  const [msg, setMsg] = useState<{ text: string; bad: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const k = getKey();
    setSaved(Boolean(k));
    setValue(k);
  }, []);

  function save() {
    const v = value.trim();
    if (!v || /\s/.test(v)) { setMsg({ text: "Paste a key with no spaces.", bad: true }); return; }
    setKey(v);
    setSaved(true);
    setMsg({ text: "Saved in this browser.", bad: false });
  }

  function remove() {
    clearKey();
    setValue("");
    setSaved(false);
    setMsg({ text: "Key removed from this browser.", bad: false });
  }

  async function test() {
    const v = value.trim();
    if (!v) { setMsg({ text: "Paste a key first.", bad: true }); return; }
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/check", { method: "POST", headers: { "x-gemini-key": v } });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setKey(v);
        setSaved(true);
        setMsg({ text: "The key works and is saved in this browser.", bad: false });
      } else {
        setMsg({ text: data.error ?? "The key check failed.", bad: true });
      }
    } catch {
      setMsg({ text: "Could not reach the server.", bad: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form" style={{ maxWidth: "30rem" }}>
      <div className="field">
        <label htmlFor="gkey">Gemini API key</label>
        <input
          id="gkey"
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={value}
          placeholder="Paste your key"
          onChange={(e) => setValue(e.target.value)}
        />
      </div>
      <div className="actions">
        <button className="btn" type="button" onClick={test} disabled={busy}>{busy ? "Checking…" : "Test and save"}</button>
        <button className="btn quiet" type="button" onClick={save}>Save without testing</button>
        {saved && <button className="btn quiet" type="button" onClick={remove}>Remove key</button>}
      </div>
      <p aria-live="polite" className={msg?.bad ? "err" : "meta"}>{msg?.text}</p>
      <p className="meta">
        Don’t have one? Create a free key at{" "}
        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a>.
        Your key stays in this browser. It is sent with each request to this site’s server, which passes it to
        Google for that one request and does not store it.
      </p>
    </div>
  );
}
