"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: "◈" },
  { href: "/admin/menu", label: "Menu & Prices", icon: "☕" },
  { href: "/admin/hours", label: "Opening Hours", icon: "◷" },
  { href: "/admin/bookings", label: "Table Bookings", icon: "▤" },
  { href: "/admin/coupons", label: "Discounts & Coupons", icon: "✦" },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin navigation" className="flex flex-col gap-1.5">
      {ADMIN_LINKS.map((link) => {
        const active =
          link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
              active
                ? "bg-espresso text-cream shadow-soft"
                : "text-cocoa hover:bg-sand"
            }`}
          >
            <span className="text-base" aria-hidden="true">
              {link.icon}
            </span>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
