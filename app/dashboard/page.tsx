import Link from "next/link";
import { MODULES, MODULE_IDS } from "@/lib/modules";

export const dynamic = "force-dynamic";

export default function Overview() {
  const ready = Boolean(process.env.GEMINI_API_KEY);
  return (
    <>
      <h1 className="page-title">What do you want to draft?</h1>
      <p className="page-sub">Pick a tool. Each one asks for a few details and returns a draft you can edit and check.</p>
      <ul className="rows">
        {MODULE_IDS.map((id) => (
          <li key={id}>
            <Link href={`/dashboard/${id}`}>
              <strong>{MODULES[id].title}</strong>
              <span>{MODULES[id].blurb}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className={ready ? "status" : "status bad"}>
        <b>Drafting engine: {ready ? "operational" : "not configured"}.</b>{" "}
        {ready ? "The server can reach the language model." : "Set GEMINI_API_KEY in the server environment."}
      </p>
    </>
  );
}
