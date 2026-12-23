import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import { BookingForm } from "@/app/components/BookingForm";
import { Photo } from "@/app/components/Photo";
import { getCurrentUser } from "@/lib/auth";
import { CAFE } from "@/lib/cafe-info";
import { puneTodayStr } from "@/lib/hours";
import { PHOTOS } from "@/lib/seed";

export const metadata: Metadata = {
  title: "Book a Table",
  description: "Reserve a table at Brew and Bloom on FC Road, Pune, and apply a café coupon while you book.",
};

async function BookingContent({ initialCoupon }: { initialCoupon: string }) {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="rounded-[2rem] border border-espresso/10 bg-paper p-10 text-center shadow-soft">
        <h2 className="font-display text-3xl font-semibold text-espresso">
          Sign in to reserve your table
        </h2>
        <p className="mx-auto mt-3 max-w-md text-base text-cocoa/80">
          An account lets us keep your bookings together and apply any coupon you
          choose to your visit.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className="rounded-full bg-espresso px-7 py-3 text-sm font-semibold text-cream transition hover:bg-cocoa"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-full border border-espresso/20 px-7 py-3 text-sm font-semibold text-espresso transition hover:bg-sand"
          >
            Create an account
          </Link>
        </div>
      </div>
    );
  }

  await io();
  return <BookingForm user={user} today={puneTodayStr()} initialCoupon={initialCoupon} />;
}

async function BookingResolver({
  searchParams,
}: {
  searchParams: Promise<{ coupon?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawCoupon = Array.isArray(params.coupon) ? params.coupon[0] : params.coupon;
  return <BookingContent initialCoupon={rawCoupon ?? ""} />;
}

export default function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ coupon?: string | string[] }>;
}) {
  return (
    <main>
      <section className="relative overflow-hidden bg-espresso text-cream">
        <Photo
          src={PHOTOS.books}
          alt="Coffee and books on a cafe table"
          className="absolute inset-0 h-full w-full opacity-25"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-espresso via-espresso/85 to-espresso/40" />
        <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-18">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-honey">
            Save a seat
          </p>
          <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">
            Book your{" "}
            <span className="italic text-honey">Brew &amp; Bloom</span> table
          </h1>
          <p className="mt-4 max-w-xl text-base text-cream/80">
            Pick a day, time and party size. Have a coupon code? Apply it here and
            we&apos;ll reserve the offer with your booking.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-[2rem] border border-espresso/10 bg-paper" />
            }
          >
            <BookingResolver searchParams={searchParams} />
          </Suspense>
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-3xl border border-espresso/10 bg-paper p-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage">
              Good to know
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-cocoa/80">
              <li>• Reservations are held for 15 minutes past your slot.</li>
              <li>• Last seating is 45 minutes before closing.</li>
              <li>• Coupons are redeemed against your bill at the cafe.</li>
              <li>• Need a bigger table? Call us at {CAFE.phone}.</li>
            </ul>
          </div>
          <div className="overflow-hidden rounded-3xl">
            <Photo
              src={PHOTOS.interior}
              alt="Brew and Bloom seating area"
              className="aspect-[4/3] w-full"
            />
          </div>
        </aside>
      </section>
    </main>
  );
}
