import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import { CouponCard } from "@/app/components/CouponCard";
import { getCoupons } from "@/lib/data";
import { puneTodayStr } from "@/lib/hours";

export const metadata: Metadata = {
  title: "Coupons & Offers",
  description: "Browse Brew and Bloom coupons and apply them when you book a table in Pune.",
};

async function CouponsGrid() {
  const coupons = await getCoupons();
  await io();
  const today = puneTodayStr();

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {coupons.map((coupon) => (
        <CouponCard key={coupon.id} coupon={coupon} today={today} />
      ))}
    </div>
  );
}

export default function CouponsPage() {
  return (
    <main>
      <section className="mx-auto max-w-7xl px-5 pt-14 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-terracotta">
          Little thank-yous
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-5xl font-semibold leading-[1.08] tracking-tight text-espresso sm:text-6xl">
          Good coffee tastes even better with an{" "}
          <span className="italic text-sage">offer.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-cocoa/85">
          Pick a code, reserve your table and we&apos;ll note the offer on your booking.
          Show your confirmation code when you arrive to redeem it with your bill.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <Suspense
          fallback={
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-3xl border border-espresso/10 bg-paper"
                />
              ))}
            </div>
          }
        >
          <CouponsGrid />
        </Suspense>

        <div className="mt-12 rounded-3xl border border-espresso/10 bg-sage-mist/70 p-8 sm:flex sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-espresso">
              Have a code from a friend?
            </h2>
            <p className="mt-1 text-sm text-cocoa/80">
              Enter it while booking and we&apos;ll check it for you instantly.
            </p>
          </div>
          <Link
            href="/book"
            className="mt-5 inline-block shrink-0 rounded-full bg-espresso px-7 py-3.5 text-sm font-semibold text-cream transition hover:bg-cocoa sm:mt-0"
          >
            Book a table →
          </Link>
        </div>
      </section>
    </main>
  );
}
