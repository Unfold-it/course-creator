"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KeyStatusBadge } from "./KeyStatusBadge";

const LINKS = [
  { href: "/create", label: "Create" },
  { href: "/editor", label: "Editor" },
  { href: "/settings", label: "Settings" },
];

export function Nav() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="flex items-center justify-between border-b border-surface-border px-6 py-3">
      <div className="flex items-center gap-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-100">
          <LogoMark />
          Course Creator
        </Link>
        <nav className="flex items-center gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                isActive(l.href) ? "bg-surface-raised text-slate-100" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <KeyStatusBadge />
    </header>
  );
}

function LogoMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H20v13H6.5A2.5 2.5 0 0 0 4 19.5v-13Z" stroke="#7C6CF6" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H20" stroke="#A99BFF" strokeWidth="1.6" />
      <path d="M9 9h7M9 12h5" stroke="#7C6CF6" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
