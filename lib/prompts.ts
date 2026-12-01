import type { ModuleId } from "./modules";

export const SYSTEM = [
  "You are an academic writing assistant that produces drafts for students.",
  "Write in a formal academic tone with precise terminology and a clear structure of sections and sub-sections.",
  "Never invent citations, author names, statistics or quotations. Where a source is needed, write [citation needed].",
  "Output plain text only, using: lines starting with '# ', '## ' or '### ' for headings; '- ' for bullets (indent nested bullets by two spaces); and plain paragraphs.",
  "Do not use tables or code blocks. Do not add commentary before or after the draft.",
].join(" ");

export const MAX_TOKENS: Record<ModuleId, number> = {
  generate: 2500,
  outline: 1200,
  literature: 2000,
};

export function buildPrompt(id: ModuleId, v: Record<string, string>): string {
  if (id === "generate") {
    return [
      "Write a structured first draft of a research paper.",
      `Topic: ${v.topic}`,
      `Format: ${v.format}`,
      `Style: ${v.style}`,
      `Scope: ${v.scope}`,
      'Include: title, abstract, introduction, body sections with sub-headings, conclusion, and a References section containing only the line "[References to be added by the author]".',
    ].join("\n");
  }
  if (id === "outline") {
    return [
      "Create a hierarchical outline of sections and sub-sections suitable for a thesis or research report.",
      `Topic: ${v.topic}`,
      v.requirements ? `Specific requirements: ${v.requirements}` : "",
      "Give one line per heading, and under each section list the key points as nested bullets.",
    ].filter(Boolean).join("\n");
  }
  return [
    "Write a literature review that groups the material below by theme, compares findings, and points out gaps in the research.",
    `Research area: ${v.area}`,
    "Keywords or source notes provided by the author:",
    v.sources,
    "Use only the material provided. Do not add sources the author did not mention. End with a short section on gaps and directions for further work.",
  ].join("\n");
}
