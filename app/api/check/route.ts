import { NextResponse } from "next/server";
import { complete } from "@/lib/llm";
import { allow } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 30;
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const key = (req.headers.get("x-gemini-key") ?? "").trim();
  if (!key || key.length > 200) return NextResponse.json({ error: "Enter a key first." }, { status: 401 });
  const client = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!allow("check-" + client)) return NextResponse.json({ error: "Too many requests. Wait a few minutes." }, { status: 429 });
  try {
    await complete(key, "Reply with the single word OK.", "Say OK.", 16);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Check failed." }, { status: 502 });
  }
}
