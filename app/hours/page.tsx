import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { OpenStatus } from "@/app/components/OpenStatus";
import { Photo } from "@/app/components/Photo";
import { getHours } from "@/lib/data";
import { formatTime12 } from "@/lib/hours";
import { PHOTOS } from "@/lib/seed";

export const metadata: Metadata = {
  title: "Opening Hours",
  description: "Opening and closing hours for Brew and Bloom on FC Road, Pune, plus live open-now status and table booking.",
};

export default async function HoursPage() {
  const hours = await getHours();

  return (
    <main>
      <section className="relative overflow-hidden bg-espresso text-cream">
        <Photo
          src={PHOTOS.interior}
          alt="Cosy seating inside Brew and Bloom"
          className="absolute inset-0 h-full w-full opacity-30"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-espresso via-espresso/85 to-espresso/35" />
        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-honey">
            Plan your visit
          </p>
          <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">
            Whenever you need a{" "}
            <span className="italic text-honey">little pause.</span>
          </h1>
          <div className="mt-6">
            <Suspense fallback={<span className="text-sm text-cream/70">Checking live status…</span>}>
              <OpenStatus />
            </Suspense>
          </div>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-cream/80">
            All times are India Standard Time (IST). Last table seating is 45 minutes
            before closing.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-espresso/10 bg-paper shadow-soft">
          <div className="grid grid-cols-3 border-b border-espresso/10 bg-sand/60 px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] text-cocoa sm:px-8">
            <span>Day</span>
            <span>Opening</span>
            <span className="text-right">Closing</span>
          </div>
          <ul className="divide-y divide-espresso/8">
            {hours.map((row) => (
              <li
                key={row.day}
                className="grid grid-cols-3 items-center px-6 py-5 text-base sm:px-8"
              >
                <span className="font-display text-lg font-semibold text-espresso">
                  {row.day}
                </span>
                {row.closed ? (
                  <span className="col-span-2 text-right text-sm font-semibold uppercase tracking-wider text-terracotta">
                    Closed
                  </span>
                ) : (
                  <>
                    <span className="text-cocoa">{formatTime12(row.open)}</span>
                    <span className="text-right text-cocoa">{formatTime12(row.close)}</span>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-3xl bg-sage-mist p-7 sm:flex-row">
          <div>
            <p className="font-display text-2xl font-semibold text-espresso">
              Ready to pull up a chair?
            </p>
            <p className="mt-1 text-sm text-cocoa/80">
              Pick a date and time — we&apos;ll hold a table for you.
            </p>
          </div>
          <Link
            href="/book"
            className="shrink-0 rounded-full bg-espresso px-7 py-3.5 text-sm font-semibold text-cream transition hover:bg-cocoa"
          >
            Book a table →
          </Link>
        </div>
      </section>
    </main>
  );
}
