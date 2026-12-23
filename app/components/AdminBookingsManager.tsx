"use client";

import { useMemo, useState } from "react";
import { updateBookingStatusAction } from "@/app/actions/admin";
import { formatDateShort } from "@/lib/format";
import { formatTime12 } from "@/lib/hours";
import type { Booking, BookingStatus } from "@/lib/types";

type Filter = "all" | BookingStatus;
const FILTERS: Filter[] = ["all", "pending", "confirmed", "cancelled"];

export function AdminBookingsManager({ bookings }: { bookings: Booking[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (filter !== "all" && b.status !== filter) return false;
      if (
        q &&
        !`${b.name} ${b.email} ${b.phone} ${b.confirmationCode} ${b.couponCode ?? ""}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, filter, query]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-espresso">
          Table bookings ({bookings.length})
        </h2>
        <p className="mt-1 text-sm text-cocoa/70">
          Review reservations, confirm tables and update booking statuses.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                filter === f
                  ? "bg-espresso text-cream"
                  : "border border-espresso/15 bg-paper text-cocoa hover:bg-sand"
              }`}
            >
              {f}
              <span className="ml-1.5 opacity-70">
                {f === "all"
                  ? bookings.length
                  : bookings.filter((b) => b.status === f).length}
              </span>
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, code, coupon…"
          className="w-full rounded-full border border-espresso/15 bg-paper px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none sm:w-64"
        />
      </div>

      {visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-espresso/20 bg-paper p-12 text-center">
          <p className="font-display text-2xl text-espresso">No bookings here</p>
          <p className="mt-2 text-sm text-cocoa/70">
            Try another status filter or check back once customers start reserving.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {visible.map((b) => (
            <li
              key={b.id}
              className="rounded-3xl border border-espresso/10 bg-paper p-6 shadow-soft"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-sm font-bold tracking-[0.14em] text-terracotta">
                      {b.confirmationCode}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        b.status === "confirmed"
                          ? "bg-sage-mist text-sage-dark"
                          : b.status === "cancelled"
                            ? "bg-espresso/10 text-cocoa/60"
                            : "bg-honey/25 text-espresso"
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold text-espresso">
                    {b.name} · {b.guests} {b.guests === 1 ? "guest" : "guests"}
                  </h3>
                  <p className="mt-1 text-sm text-cocoa/80">
                    {formatDateShort(b.date)} at {formatTime12(b.time)}
                  </p>
                  <p className="mt-1 text-xs text-cocoa/65">
                    {b.email} · {b.phone}
                  </p>
                </div>

                <form action={updateBookingStatusAction} className="flex items-center gap-2">
                  <input type="hidden" name="bookingId" value={b.id} />
                  <label className="text-xs font-semibold uppercase tracking-wider text-cocoa/60">
                    Status
                    <select
                      name="status"
                      defaultValue={b.status}
                      onChange={(e) => e.currentTarget.form?.requestSubmit()}
                      className="mt-1 block rounded-xl border border-espresso/15 bg-cream px-3 py-2 text-sm font-medium capitalize text-espresso focus:border-terracotta focus:outline-none"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </label>
                  <button
                    type="submit"
                    className="mt-5 rounded-full bg-espresso px-3.5 py-2 text-xs font-semibold text-cream hover:bg-cocoa"
                  >
                    Update
                  </button>
                </form>
              </div>

              {(b.couponCode || b.notes) && (
                <div className="mt-4 flex flex-wrap gap-3 border-t border-espresso/8 pt-4 text-xs text-cocoa/80">
                  {b.couponCode && (
                    <span className="rounded-full bg-sage-mist px-3 py-1.5 font-semibold text-sage-dark">
                      {b.couponCode} · {b.discountLabel}
                    </span>
                  )}
                  {b.notes && <span className="italic">“{b.notes}”</span>}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
