"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/generate", label: "Generate paper" },
  { href: "/dashboard/outline", label: "Draft outline" },
  { href: "/dashboard/literature", label: "Literature review" },
  { href: "/dashboard/settings", label: "API key" },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  const path = usePathname();
  return (
    <>
      <header className="topbar">
        <button
          className="btn quiet"
          type="button"
          aria-expanded={open}
          aria-controls="sidebar"
          onClick={() => setOpen(!open)}
        >
          {open ? "Hide menu" : "Show menu"}
        </button>
        <Link href="/" className="brand">AltierX-lite</Link>
      </header>
      <div className={open ? "layout" : "layout closed"}>
        <nav className="nav" id="sidebar" aria-label="Modules">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={path === l.href ? "page" : undefined}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <main className="main">{children}</main>
      </div>
    </>
  );
}
