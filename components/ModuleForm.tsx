"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MODULES, ModuleId } from "@/lib/modules";
import { getKey } from "@/lib/key";
import { savePdf } from "@/lib/pdf";
import Prose from "./Prose";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

export default function ModuleForm({ id }: { id: ModuleId }) {
  const def = MODULES[id];
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(def.fields.map((f) => [f.key, f.kind === "select" ? f.options![0] : ""]))
  );
  const [loaded, setLoaded] = useState(false);
  const [hasKey, setHasKey] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errField, setErrField] = useState<string | null>(null);
  const [text, setText] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);

  // Restore the last inputs and draft for this module.
  useEffect(() => {
    setHasKey(Boolean(getKey()));
    try {
      const raw = localStorage.getItem("altierx:draft:" + id);
      const s = raw ? JSON.parse(raw) : null;
      if (s && typeof s === "object") {
        if (s.values && typeof s.values === "object") {
          setValues((prev) => {
            const next = { ...prev };
            for (const f of def.fields) {
              const v = s.values[f.key];
              if (typeof v === "string" && (f.kind !== "select" || f.options!.includes(v))) next[f.key] = v;
            }
            return next;
          });
        }
        if (typeof s.text === "string") setText(s.text);
      }
    } catch { /* ignore bad saved data */ }
    setLoaded(true);
  }, [id, def.fields]);

  // Autosave.
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem("altierx:draft:" + id, JSON.stringify({ values, text })); } catch { /* storage blocked */ }
  }, [values, text, loaded, id]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setErrField(null);
    setMsg(null);
    const key = getKey();
    if (!key) {
      setHasKey(false);
      setError("Add your Gemini API key first.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/${id}`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-gemini-key": key },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "The request failed. Try again.");
        setErrField(data.field ?? null);
      } else {
        setText(data.text);
        setEditing(false);
      }
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setMsg("Copied to the clipboard.");
    } catch {
      setMsg("Copy failed. Select the text and copy it manually.");
    }
  }

  async function pdf() {
    if (!text) return;
    setPdfBusy(true);
    setMsg(null);
    try {
      const name = `altierx-${id}-${slug(values.topic || values.area || "draft") || "draft"}`;
      await savePdf(text, name);
      setMsg("PDF saved to your downloads.");
    } catch {
      setMsg("Could not create the PDF. Try Copy text instead.");
    } finally {
      setPdfBusy(false);
    }
  }

  const words = text ? text.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <>
      {!hasKey && (
        <p className="notice">
          Add your free Gemini API key to generate drafts. <Link href="/dashboard/settings">Add key</Link>
        </p>
      )}
      <div className="workspace">
        <form className="form" onSubmit={submit} noValidate>
          {def.fields.map((f) => (
            <div className="field" key={f.key}>
              <label htmlFor={f.key}>{f.label}</label>
              {f.kind === "text" && (
                <input
                  id={f.key}
                  value={values[f.key]}
                  placeholder={f.placeholder}
                  aria-invalid={errField === f.key}
                  onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                />
              )}
              {f.kind === "textarea" && (
                <textarea
                  id={f.key}
                  value={values[f.key]}
                  placeholder={f.placeholder}
                  aria-invalid={errField === f.key}
                  onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                />
              )}
              {f.kind === "select" && (
                <select
                  id={f.key}
                  value={values[f.key]}
                  onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                >
                  {f.options!.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              )}
              {errField === f.key && error && <p className="err">{error}</p>}
            </div>
          ))}
          <div>
            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Working…" : def.action}
            </button>
          </div>
          <p className="meta">Your inputs and the last draft are saved in this browser.</p>
        </form>

        <section aria-live="polite">
          <div className="preview-head">
            <h2>{def.previewTitle}</h2>
            {text && !loading && (
              <div className="actions">
                <button className="btn quiet" type="button" onClick={() => setEditing(!editing)}>
                  {editing ? "Done editing" : "Edit"}
                </button>
                <button className="btn quiet" type="button" onClick={copy}>Copy text</button>
                <button className="btn quiet" type="button" onClick={pdf} disabled={pdfBusy}>
                  {pdfBusy ? "Making PDF…" : "Save as PDF"}
                </button>
              </div>
            )}
          </div>
          <p className="verify">
            <span className="mark">Check every claim and reference against real sources before you use this.</span>
          </p>
          <div className="sheet">
            {loading ? (
              <div className="state">
                <strong>Writing your draft</strong>
                This can take up to a minute.
              </div>
            ) : error && !errField ? (
              <div className="state error" role="alert">
                <strong>No draft this time</strong>
                {error} Your inputs are still in the form.
              </div>
            ) : text ? (
              editing ? (
                <textarea
                  className="edit-area"
                  aria-label="Edit draft text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              ) : (
                <Prose text={text} />
              )
            ) : (
              <div className="state">
                <strong>No content yet</strong>
                Fill in the form and select “{def.action}”. The result appears here.
              </div>
            )}
          </div>
          {text && !loading && (
            <p className="meta">{words.toLocaleString()} words{msg ? ` · ${msg}` : ""}</p>
          )}
        </section>
      </div>
    </>
  );
}
