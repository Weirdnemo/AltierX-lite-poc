import { NextResponse } from "next/server";
import { MODULES, ModuleId } from "@/lib/modules";
import { buildPrompt, SYSTEM, MAX_TOKENS } from "@/lib/prompts";
import { complete } from "@/lib/llm";
import { allow } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: { module: string } }) {
  const def = MODULES[params.module as ModuleId];
  if (!def) return NextResponse.json({ error: "Unknown module." }, { status: 404 });

  // The key comes from the visitor's browser, is used for this one request, and is never stored or logged.
  const key = (req.headers.get("x-gemini-key") ?? "").trim();
  if (!key || key.length > 200) {
    return NextResponse.json({ error: "Add your Gemini API key on the API key page first." }, { status: 401 });
  }

  const client = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!allow(client)) {
    return NextResponse.json({ error: "Too many requests. Wait a few minutes and try again." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const values: Record<string, string> = {};
  for (const f of def.fields) {
    const raw = (body as Record<string, unknown>)[f.key];
    const v = typeof raw === "string" ? raw.trim() : "";
    if (f.required && !v) {
      return NextResponse.json({ error: `${f.label} is required.`, field: f.key }, { status: 400 });
    }
    if (v.length > f.max) {
      return NextResponse.json({ error: `${f.label} must be ${f.max} characters or fewer.`, field: f.key }, { status: 400 });
    }
    if (f.kind === "select" && !f.options!.includes(v)) {
      return NextResponse.json({ error: `Choose a value for ${f.label}.`, field: f.key }, { status: 400 });
    }
    values[f.key] = v;
  }

  try {
    const text = await complete(key, SYSTEM, buildPrompt(def.id, values), MAX_TOKENS[def.id]);
    return NextResponse.json({ text });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Something went wrong. Try again.";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
