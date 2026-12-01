export type ModuleId = "generate" | "outline" | "literature";

export type Field = {
  key: string;
  label: string;
  kind: "text" | "textarea" | "select";
  options?: string[];
  required?: boolean;
  max: number;
  placeholder?: string;
};

export type ModuleDef = {
  id: ModuleId;
  title: string;
  blurb: string;
  action: string;
  previewTitle: string;
  fields: Field[];
};

export const MODULES: Record<ModuleId, ModuleDef> = {
  generate: {
    id: "generate",
    title: "Generate paper",
    blurb: "A structured first draft with abstract, introduction, body sections and conclusion.",
    action: "Generate paper",
    previewTitle: "Paper draft",
    fields: [
      { key: "topic", label: "Research topic", kind: "text", required: true, max: 300, placeholder: "Federated learning for medical imaging" },
      { key: "format", label: "Format", kind: "select", max: 100, options: ["IEEE conference paper", "APA research article", "Review article", "Technical report"] },
      { key: "style", label: "Style", kind: "select", max: 100, options: ["Formal, argumentative", "Formal, descriptive", "Formal, concise"] },
      { key: "scope", label: "Scope", kind: "select", max: 100, options: ["Narrow: one focused question", "Moderate", "Broad survey"] },
    ],
  },
  outline: {
    id: "outline",
    title: "Draft outline",
    blurb: "A hierarchical outline of sections and sub-sections for a thesis or report.",
    action: "Draft outline",
    previewTitle: "Outline",
    fields: [
      { key: "topic", label: "Research topic", kind: "text", required: true, max: 300, placeholder: "Effects of sleep on exam performance" },
      { key: "requirements", label: "Specific requirements (optional)", kind: "textarea", max: 600, placeholder: "Include a methodology section. Keep it to five chapters." },
    ],
  },
  literature: {
    id: "literature",
    title: "Literature review",
    blurb: "A thematic synthesis of your sources that compares findings and points out gaps.",
    action: "Write review",
    previewTitle: "Literature review",
    fields: [
      { key: "area", label: "Main research area", kind: "text", required: true, max: 200, placeholder: "Transformer models for time-series forecasting" },
      { key: "sources", label: "Keywords or notes on your sources", kind: "textarea", required: true, max: 3000, placeholder: "One source per line: authors, year, and what they found." },
    ],
  },
};

export const MODULE_IDS = Object.keys(MODULES) as ModuleId[];
