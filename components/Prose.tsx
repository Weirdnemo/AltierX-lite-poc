import { Fragment, ReactNode } from "react";

function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.length > 4 && p.startsWith("**") && p.endsWith("**")
      ? <strong key={i}>{p.slice(2, -2)}</strong>
      : <Fragment key={i}>{p}</Fragment>
  );
}

export default function Prose({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const lines = text.replace(/\r/g, "").split("\n");
  let bullets: { depth: number; text: string }[] = [];

  const flush = (k: number) => {
    if (!bullets.length) return;
    const items = bullets;
    out.push(
      <ul key={"u" + k}>
        {items.map((b, i) => (
          <li key={i} style={{ marginLeft: b.depth * 1.25 + "rem" }}>{inline(b.text)}</li>
        ))}
      </ul>
    );
    bullets = [];
  };

  lines.forEach((raw, i) => {
    const m = raw.match(/^(\s*)[-*]\s+(.*)$/);
    if (m) {
      bullets.push({ depth: Math.min(Math.floor(m[1].length / 2), 4), text: m[2] });
      return;
    }
    flush(i);
    const line = raw.trim();
    if (!line) return;
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      if (level === 1) out.push(<h2 key={i}>{inline(h[2])}</h2>);
      else if (level === 2) out.push(<h3 key={i}>{inline(h[2])}</h3>);
      else out.push(<h4 key={i}>{inline(h[2])}</h4>);
      return;
    }
    out.push(<p key={i}>{inline(line)}</p>);
  });
  flush(lines.length);

  return <div className="sheet-body">{out}</div>;
}
