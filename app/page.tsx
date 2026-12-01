import Link from "next/link";

export default function Landing() {
  return (
    <main className="landing">
      <div className="landing-bar">
        <span className="brand">AltierX-lite</span>
        <Link className="btn quiet" href="/dashboard">Dashboard</Link>
      </div>

      <section className="hero">
        <div>
          <h1>Start with a structure, not a blank page.</h1>
          <p className="lede">
            Three small tools for the first stage of research writing: a paper draft, an outline,
            and a literature review. Fill in a short form and read the result beside it.
          </p>
          <Link className="btn" href="/dashboard">Get started</Link>
          <p className="hero-note">No sign-in. Bring your own free Gemini key. Every draft needs checking against your real sources before you use it.</p>
        </div>

        <div className="sheet sample" aria-label="Sample outline">
          <h3>Sleep and exam performance</h3>
          <ul>
            <li>1. Introduction
              <ul>
                <li>Research question and scope</li>
                <li>Why the topic matters for students</li>
              </ul>
            </li>
            <li>2. Literature review
              <ul>
                <li>Sleep duration and memory consolidation</li>
                <li>Gaps: self-reported sleep data</li>
              </ul>
            </li>
            <li>3. Methodology</li>
          </ul>
          <p className="mark" style={{ fontFamily: "var(--sans)", fontSize: "0.88rem", display: "inline-block" }}>
            Check every claim against the original source.
          </p>
        </div>
      </section>

      <section className="what">
        <div>
          <h2>Generate paper</h2>
          <p>Abstract, introduction, body sections and conclusion in the format and style you pick.</p>
        </div>
        <div>
          <h2>Draft outline</h2>
          <p>Sections and sub-sections for a thesis or report, shaped by your requirements.</p>
        </div>
        <div>
          <h2>Literature review</h2>
          <p>Your source notes grouped by theme, with the gaps in the research pointed out.</p>
        </div>
      </section>
    </main>
  );
}
