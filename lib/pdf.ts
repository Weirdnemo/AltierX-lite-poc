import type { jsPDF } from "jspdf";

// Built-in PDF fonts only cover Latin-1, so map common symbols and drop the rest.
const MAP: Record<string, string> = {
  "\u2018": "'", "\u2019": "'", "\u201C": '"', "\u201D": '"', "\u2013": "-", "\u2014": "--", "\u2026": "...",
  "\u2022": "-", "\u00A0": " ", "\u2265": ">=", "\u2264": "<=", "\u2260": "!=", "\u2248": "~", "\u2192": "->",
  "\u2190": "<-", "\u221E": "inf", "\u2211": "sum", "\u03B1": "alpha", "\u03B2": "beta", "\u03B3": "gamma",
  "\u03B4": "delta", "\u03B5": "epsilon", "\u03B8": "theta", "\u03BB": "lambda", "\u03BC": "mu", "\u03C0": "pi",
  "\u03C3": "sigma", "\u03C6": "phi", "\u03C9": "omega", "\u0394": "Delta", "\u03A3": "Sigma",
};

export function clean(s: string): string {
  return s
    .replace(/\*\*/g, "")
    .replace(/[^\u0000-\u00ff]/g, (c) => MAP[c] ?? "")
    .replace(/[\u0000-\u0008\u000b-\u001f]/g, "");
}

type Block =
  | { t: "h"; level: 1 | 2 | 3; text: string }
  | { t: "p"; text: string }
  | { t: "li"; depth: number; text: string };

function parse(text: string): Block[] {
  const out: Block[] = [];
  for (const raw of text.replace(/\r/g, "").split("\n")) {
    const li = raw.match(/^(\s*)[-*]\s+(.*)$/);
    if (li) { out.push({ t: "li", depth: Math.min(Math.floor(li[1].length / 2), 4), text: clean(li[2]) }); continue; }
    const line = raw.trim();
    if (!line) continue;
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) { out.push({ t: "h", level: h[1].length as 1 | 2 | 3, text: clean(h[2]) }); continue; }
    out.push({ t: "p", text: clean(line) });
  }
  return out;
}

export async function buildPdf(text: string, footer: string): Promise<jsPDF> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, H = 297, M = 22, maxW = W - 2 * M;
  let y = M;

  const lh = (size: number) => size * 0.3528 * 1.45;
  const ensure = (h: number) => { if (y + h > H - M) { doc.addPage(); y = M; } };

  function write(txt: string, size: number, style: "normal" | "bold" | "italic", x: number, width: number) {
    doc.setFont("times", style);
    doc.setFontSize(size);
    const lines: string[] = doc.splitTextToSize(txt, width);
    for (const l of lines) {
      ensure(lh(size));
      y += lh(size);
      doc.text(l, x, y);
    }
  }

  let first = true;
  for (const b of parse(text)) {
    if (b.t === "h") {
      const size = b.level === 1 ? 17 : b.level === 2 ? 13.5 : 11.5;
      if (!first) y += b.level === 1 ? 4 : 3.5;
      ensure(lh(size) * 2);
      write(b.text, size, b.level === 3 ? "italic" : "bold", M, maxW);
      y += 1.5;
    } else if (b.t === "li") {
      const x = M + b.depth * 6;
      ensure(lh(11));
      doc.setFillColor(22, 33, 58);
      doc.circle(x + 1.2, y + lh(11) * 0.62, 0.45, "F");
      write(b.text, 11, "normal", x + 4.5, maxW - b.depth * 6 - 4.5);
      y += 0.8;
    } else {
      write(b.text, 11, "normal", M, maxW);
      y += 2.5;
    }
    first = false;
  }

  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 108, 122);
    doc.text(clean(footer), M, H - 10);
    doc.text(`Page ${i} of ${n}`, W - M, H - 10, { align: "right" });
  }
  return doc;
}

export async function savePdf(text: string, filename: string): Promise<void> {
  const doc = await buildPdf(text, "Draft made with AltierX-lite. Check every claim and reference against real sources.");
  doc.save(filename.endsWith(".pdf") ? filename : filename + ".pdf");
}
