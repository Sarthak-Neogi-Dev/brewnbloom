"use client";

import { useActionState, useEffect, useState } from "react";
import {
  createBookingAction,
  getAvailabilityAction,
  validateCouponAction,
} from "@/app/actions/booking";
import type { CouponEvaluation } from "@/lib/coupons";
import { formatTime12, SLOT_CAPACITY } from "@/lib/hours";
import type { ActionState, PublicUser } from "@/lib/types";

interface Availability {
  closed: boolean;
  slots: string[];
  booked: Record<string, number>;
}

export function BookingForm({
  user,
  today,
  initialCoupon = "",
}: {
  user: PublicUser;
  today: string;
  initialCoupon?: string;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    createBookingAction,
    {},
  );
  const [date, setDate] = useState(today);
  const [guests, setGuests] = useState(2);
  const [time, setTime] = useState("");
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [couponCode, setCouponCode] = useState(initialCoupon.toUpperCase());
  const [couponCheck, setCouponCheck] = useState<CouponEvaluation | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(Boolean(initialCoupon));

  useEffect(() => {
    let cancelled = false;
    getAvailabilityAction(date).then((result) => {
      if (!cancelled) setAvailability(result);
    });
    return () => {
      cancelled = true;
    };
  }, [date]);

  useEffect(() => {
    if (!initialCoupon || !date) return;
    let cancelled = false;
    validateCouponAction(initialCoupon, date, guests).then((result) => {
      if (!cancelled) {
        setCouponCheck(result);
        setCheckingCoupon(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [initialCoupon, date, guests]);

  function onDateChange(nextDate: string) {
    setDate(nextDate);
    setTime("");
    setAvailability(null);
    setCouponCheck(null);
  }

  async function checkCoupon() {
    if (!couponCode.trim() || !date) return;
    setCheckingCoupon(true);
    const result = await validateCouponAction(couponCode, date, guests);
    setCouponCheck(result);
    setCheckingCoupon(false);
  }

  if (state.confirmationCode) {
    return (
      <div className="rounded-[2rem] border border-sage/30 bg-sage-mist/70 p-8 text-center shadow-soft sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage text-2xl text-white">
          ✓
        </div>
        <h2 className="mt-5 font-display text-3xl font-semibold text-espresso sm:text-4xl">
          Your table is booked!
        </h2>
        <p className="mx-auto mt-3 max-w-md text-base text-cocoa/85">
          {state.success}
        </p>
        <div className="mx-auto mt-7 max-w-sm rounded-2xl border border-dashed border-sage bg-paper p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sage">
            Confirmation code
          </p>
          <p className="mt-2 font-mono text-3xl font-bold tracking-[0.16em] text-espresso">
            {state.confirmationCode}
          </p>
          <p className="mt-3 text-sm text-cocoa/80">
            {new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}{" "}
            · {time ? formatTime12(time) : ""} · {guests} guests
          </p>
          {couponCheck?.valid && couponCode && (
            <p className="mt-3 rounded-xl bg-sage-mist px-3 py-2 text-sm font-semibold text-sage-dark">
              Offer applied: {couponCheck.discountLabel} ({couponCode.toUpperCase()})
            </p>
          )}
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href="/account"
            className="rounded-full bg-espresso px-7 py-3 text-sm font-semibold text-cream transition hover:bg-cocoa"
          >
            View my bookings
          </a>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full border border-espresso/20 px-7 py-3 text-sm font-semibold text-espresso transition hover:bg-sand"
          >
            Book another table
          </button>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="date" className="block text-sm font-semibold text-espresso">
            Date
          </label>
          <input
            id="date"
            name="date"
            type="date"
            required
            min={today}
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-3 text-sm text-espresso focus:border-terracotta focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="guests" className="block text-sm font-semibold text-espresso">
            Number of guests
          </label>
          <select
            id="guests"
            name="guests"
            value={guests}
            onChange={(e) => {
              setGuests(Number(e.target.value));
              setCouponCheck(null);
            }}
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-3 text-sm text-espresso focus:border-terracotta focus:outline-none"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <span className="block text-sm font-semibold text-espresso">Choose a time</span>
          <span className="text-xs text-cocoa/60">Last seating 45 min before close</span>
        </div>
        <input type="hidden" name="time" value={time} />
        {availability?.closed ? (
          <p className="mt-3 rounded-2xl border border-terracotta/25 bg-terracotta/10 px-4 py-4 text-sm text-terracotta-dark">
            We&apos;re closed on this day. Please pick another date.
          </p>
        ) : availability ? (
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {availability.slots.map((slot) => {
              const left = Math.max(0, SLOT_CAPACITY - (availability.booked[slot] ?? 0));
              const full = left === 0;
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={full}
                  onClick={() => setTime(slot)}
                  title={full ? "Fully booked" : `${left} tables left`}
                  className={`rounded-xl border px-2 py-2.5 text-center text-xs font-semibold transition ${
                    full
                      ? "cursor-not-allowed border-espresso/10 bg-sand/60 text-cocoa/35 line-through"
                      : time === slot
                        ? "border-espresso bg-espresso text-cream shadow-soft"
                        : "border-espresso/15 bg-paper text-espresso hover:border-terracotta hover:bg-sand/50"
                  }`}
                >
                  {formatTime12(slot)}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-3 text-sm text-cocoa/60">Loading available times…</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="block text-sm font-semibold text-espresso">
            Name on the reservation
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            defaultValue={user.name}
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-3 text-sm text-espresso focus:border-terracotta focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="phone" className="block text-sm font-semibold text-espresso">
            Phone number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            placeholder="+91 98765 43210"
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-3 text-sm text-espresso placeholder:text-cocoa/40 focus:border-terracotta focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="couponCode" className="block text-sm font-semibold text-espresso">
          Coupon code <span className="font-normal text-cocoa/60">(optional)</span>
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="couponCode"
            name="couponCode"
            type="text"
            value={couponCode}
            onChange={(e) => {
              setCouponCode(e.target.value.toUpperCase());
              setCouponCheck(null);
            }}
            placeholder="e.g. BLOOM10"
            className="min-w-0 flex-1 rounded-2xl border border-espresso/15 bg-cream px-4 py-3 font-mono text-sm uppercase tracking-wider text-espresso placeholder:font-sans placeholder:tracking-normal placeholder:text-cocoa/40 focus:border-terracotta focus:outline-none"
          />
          <button
            type="button"
            onClick={checkCoupon}
            disabled={checkingCoupon || !couponCode.trim()}
            className="shrink-0 rounded-2xl border border-espresso/20 bg-paper px-5 text-sm font-semibold text-espresso transition hover:bg-sand disabled:opacity-50"
          >
            {checkingCoupon ? "Checking…" : "Apply"}
          </button>
        </div>
        {couponCheck && (
          <p
            className={`mt-2 text-sm font-medium ${
              couponCheck.valid ? "text-sage-dark" : "text-terracotta"
            }`}
          >
            {couponCheck.valid
              ? `✓ ${couponCheck.discountLabel} will be reserved for your table.`
              : couponCheck.reason}
          </p>
        )}
        <p className="mt-1.5 text-xs text-cocoa/60">
          <a href="/coupons" className="underline underline-offset-2 hover:text-terracotta">
            Browse available offers
          </a>
        </p>
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-semibold text-espresso">
          Special requests <span className="font-normal text-cocoa/60">(optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          maxLength={400}
          placeholder="High chair, birthday cake, window seat…"
          className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-3 text-sm text-espresso placeholder:text-cocoa/40 focus:border-terracotta focus:outline-none"
        />
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-2xl border border-terracotta/30 bg-terracotta/10 px-4 py-3 text-sm text-terracotta-dark"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending || !time}
        className="w-full rounded-full bg-espresso py-4 text-sm font-semibold text-cream shadow-soft transition hover:bg-cocoa disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "Reserving your table…" : "Confirm reservation"}
      </button>
    </form>
  );
}
