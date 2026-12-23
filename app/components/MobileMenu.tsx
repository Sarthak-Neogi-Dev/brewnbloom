"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { NAV_LINKS } from "@/lib/nav";

export function MobileMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-espresso/15 text-espresso"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          {open ? (
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
          )}
        </svg>
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full border-b border-espresso/10 bg-paper/98 px-5 py-5 shadow-soft backdrop-blur">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-base font-medium text-espresso transition hover:bg-sand"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 border-t border-espresso/10 pt-4">{children}</div>
        </div>
      )}
    </div>
  );
}
