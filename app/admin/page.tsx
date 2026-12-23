import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getBookings, getCoupons, getHours, getMenu } from "@/lib/data";
import { formatDateShort } from "@/lib/format";
import { formatTime12, puneTodayStr } from "@/lib/hours";

export const metadata: Metadata = { title: "Admin Overview" };

export default async function AdminOverviewPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/login");

  const [menu, hours, coupons, bookings] = await Promise.all([
    getMenu(),
    getHours(),
    getCoupons(),
    getBookings(),
  ]);
  await io();
  const today = puneTodayStr();
  const todayBookings = bookings.filter((b) => b.date === today && b.status !== "cancelled");
  const pending = bookings.filter((b) => b.status === "pending");
  const openDays = hours.filter((h) => !h.closed).length;

  const stats = [
    { label: "Menu items", value: menu.length, note: `${menu.filter((m) => m.available).length} available`, href: "/admin/menu" },
    { label: "Bookings today", value: todayBookings.length, note: `${pending.length} awaiting confirmation`, href: "/admin/bookings" },
    { label: "Active coupons", value: coupons.filter((c) => c.active).length, note: `${coupons.length} total offers`, href: "/admin/coupons" },
    { label: "Open days", value: openDays, note: "of 7 days a week", href: "/admin/hours" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-terracotta">
          Good to see you, {user.name}
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-espresso sm:text-5xl">
          Cafe overview
        </h1>
        <p className="mt-2 text-sm text-cocoa/75">
          Everything you need to keep Brew and Bloom running smoothly.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-3xl border border-espresso/10 bg-paper p-6 shadow-soft transition hover:-translate-y-0.5 hover:border-terracotta/40"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cocoa/65">
              {stat.label}
            </p>
            <p className="mt-3 font-display text-4xl font-semibold text-espresso">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-sage-dark">{stat.note}</p>
          </Link>
        ))}
      </div>

      <div className="rounded-3xl border border-espresso/10 bg-paper p-7 shadow-soft">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-espresso">
            Recent bookings
          </h2>
          <Link
            href="/admin/bookings"
            className="text-sm font-semibold text-terracotta hover:underline"
          >
            View all →
          </Link>
        </div>
        {bookings.length === 0 ? (
          <p className="mt-6 text-sm text-cocoa/70">
            No reservations yet. They&apos;ll show up here as soon as customers book.
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-espresso/8">
            {bookings.slice(0, 6).map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm">
                <div>
                  <p className="font-semibold text-espresso">
                    {b.name} · {b.guests} {b.guests === 1 ? "guest" : "guests"}
                  </p>
                  <p className="text-xs text-cocoa/70">
                    {formatDateShort(b.date)} at {formatTime12(b.time)} · {b.confirmationCode}
                    {b.couponCode ? ` · ${b.couponCode}` : ""}
                  </p>
                </div>
                <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold capitalize text-cocoa">
                  {b.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
