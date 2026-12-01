import Link from "next/link";
import { MODULES, MODULE_IDS } from "@/lib/modules";
import KeyStatus from "@/components/KeyStatus";

export default function Overview() {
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
      <KeyStatus />
    </>
  );
}
