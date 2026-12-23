import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { cancelBookingAction } from "@/app/actions/booking";
import { getCurrentUser } from "@/lib/auth";
import { getBookings } from "@/lib/data";
import { formatDateLong } from "@/lib/format";
import { formatTime12 } from "@/lib/hours";

export const metadata: Metadata = { title: "My Bookings" };

function StatusPill({ status }: { status: string }) {
  const styles =
    status === "confirmed"
      ? "bg-sage-mist text-sage-dark"
      : status === "cancelled"
        ? "bg-espresso/10 text-cocoa/60"
        : "bg-honey/25 text-espresso";
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles}`}>
      {status}
    </span>
  );
}

async function AccountPanel() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="rounded-[2rem] border border-espresso/10 bg-paper p-10 text-center shadow-soft">
        <h2 className="font-display text-3xl font-semibold text-espresso">
          Sign in to see your bookings
        </h2>
        <p className="mt-3 text-base text-cocoa/80">
          Your reserved tables and offers live right here once you&apos;re signed in.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-full bg-espresso px-7 py-3 text-sm font-semibold text-cream transition hover:bg-cocoa"
        >
          Sign in →
        </Link>
      </div>
    );
  }

  const bookings = (await getBookings()).filter((b) => b.userId === user.id);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-espresso/10 bg-paper p-7 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage">
          Welcome back
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold text-espresso">
          Hello, {user.name}
        </h2>
        <p className="mt-1 text-sm text-cocoa/70">{user.email}</p>
      </div>

      <div className="flex items-center justify-between gap-4">
        <h3 className="font-display text-2xl font-semibold text-espresso">
          Your reservations ({bookings.length})
        </h3>
        <Link
          href="/book"
          className="rounded-full bg-espresso px-6 py-3 text-sm font-semibold text-cream transition hover:bg-cocoa"
        >
          Book another table
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-espresso/20 bg-paper p-12 text-center">
          <p className="font-display text-2xl text-espresso">No bookings yet</p>
          <p className="mt-2 text-sm text-cocoa/75">
            Your favourite corner of the cafe is just a click away.
          </p>
          <Link
            href="/book"
            className="mt-5 inline-block rounded-full bg-espresso px-6 py-2.5 text-sm font-semibold text-cream"
          >
            Book a table
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {bookings.map((booking) => (
            <li
              key={booking.id}
              className="rounded-3xl border border-espresso/10 bg-paper p-6 shadow-soft"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-sm font-bold tracking-[0.14em] text-terracotta">
                      {booking.confirmationCode}
                    </span>
                    <StatusPill status={booking.status} />
                  </div>
                  <h4 className="mt-2 font-display text-xl font-semibold text-espresso">
                    {formatDateLong(booking.date)} · {formatTime12(booking.time)}
                  </h4>
                  <p className="mt-1 text-sm text-cocoa/75">
                    {booking.guests} {booking.guests === 1 ? "guest" : "guests"} ·{" "}
                    {booking.name} · {booking.phone}
                  </p>
                </div>
                {booking.status !== "cancelled" && (
                  <form action={cancelBookingAction}>
                    <input type="hidden" name="bookingId" value={booking.id} />
                    <button
                      type="submit"
                      className="rounded-full border border-terracotta/30 px-4 py-2 text-xs font-semibold text-terracotta transition hover:bg-terracotta/10"
                    >
                      Cancel booking
                    </button>
                  </form>
                )}
              </div>
              {(booking.couponCode || booking.notes) && (
                <div className="mt-4 flex flex-wrap gap-3 border-t border-espresso/8 pt-4 text-xs text-cocoa/80">
                  {booking.couponCode && (
                    <span className="rounded-full bg-sage-mist px-3 py-1.5 font-semibold text-sage-dark">
                      {booking.couponCode} · {booking.discountLabel}
                    </span>
                  )}
                  {booking.notes && <span className="italic">“{booking.notes}”</span>}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <main>
      <section className="mx-auto max-w-4xl px-5 pt-14 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-terracotta">
          Your corner
        </p>
        <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight text-espresso">
          My bookings
        </h1>
      </section>
      <section className="mx-auto max-w-4xl px-5 py-10 pb-20 sm:px-8">
        <Suspense
          fallback={
            <div className="h-64 animate-pulse rounded-3xl border border-espresso/10 bg-paper" />
          }
        >
          <AccountPanel />
        </Suspense>
      </section>
    </main>
  );
}
