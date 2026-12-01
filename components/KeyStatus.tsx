"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getKey } from "@/lib/key";

export default function KeyStatus() {
  const [has, setHas] = useState<boolean | null>(null);
  useEffect(() => setHas(Boolean(getKey())), []);
  if (has === null) return <p className="status">&nbsp;</p>;
  return has ? (
    <p className="status"><b>Gemini key: saved in this browser.</b> You can generate drafts.</p>
  ) : (
    <p className="status bad"><b>Gemini key: not set.</b> <Link href="/dashboard/settings">Add your free key</Link> to start.</p>
  );
}
