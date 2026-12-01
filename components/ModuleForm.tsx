"use client";

import { useState } from "react";
import { MODULES, ModuleId } from "@/lib/modules";
import Prose from "./Prose";

export default function ModuleForm({ id }: { id: ModuleId }) {
  const def = MODULES[id];
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(def.fields.map((f) => [f.key, f.kind === "select" ? f.options![0] : ""]))
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errField, setErrField] = useState<string | null>(null);
  const [text, setText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setErrField(null);
    setCopied(false);
    try {
      const res = await fetch(`/api/${id}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "The request failed. Try again.");
        setErrField(data.field ?? null);
      } else {
        setText(data.text);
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
      setCopied(true);
    } catch {
      setError("Copy failed. Select the text and copy it manually.");
    }
  }

  return (
    <div className="workspace">
      <form className="form" onSubmit={submit} noValidate>
        {def.fields.map((f) => (
          <div className="field" key={f.key}>
            <label htmlFor={f.key}>{f.label}</label>
            {f.kind === "text" && (
              <input
                id={f.key}
                value={values[f.key]}
                maxLength={f.max + 50}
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
      </form>

      <section aria-live="polite">
        <div className="preview-head">
          <h2>{def.previewTitle}</h2>
          {text && !loading && (
            <button className="btn quiet" type="button" onClick={copy}>
              {copied ? "Copied" : "Copy text"}
            </button>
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
            <Prose text={text} />
          ) : (
            <div className="state">
              <strong>No content yet</strong>
              Fill in the form and select “{def.action}”. The result appears here.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
