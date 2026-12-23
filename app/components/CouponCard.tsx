"use client";

import Link from "next/link";
import { useState } from "react";
import { discountLabel, isCouponCurrentlyAvailable } from "@/lib/coupons";
import { formatDateShort } from "@/lib/format";
import type { Coupon } from "@/lib/types";

export function CouponCard({
  coupon,
  today,
}: {
  coupon: Coupon;
  today: string;
}) {
  const [copied, setCopied] = useState(false);
  const available = isCouponCurrentlyAvailable(coupon, today);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article className="relative flex flex-col overflow-hidden rounded-3xl border border-espresso/10 bg-paper p-7 shadow-soft transition hover:-translate-y-1">
      <div className="flex items-start justify-between gap-3">
        <span
          className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] ${
            available
              ? "bg-sage-mist text-sage-dark"
              : "bg-espresso/8 text-cocoa/55"
          }`}
        >
          {available ? "Available now" : "Unavailable"}
        </span>
        {coupon.minGuests > 1 && (
          <span className="text-xs font-medium text-cocoa/65">
            {coupon.minGuests}+ guests
          </span>
        )}
      </div>

      <h3 className="mt-5 font-display text-2xl font-semibold text-espresso">
        {coupon.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-cocoa/80">{coupon.description}</p>

      <div className="mt-6 rounded-2xl border-2 border-dashed border-terracotta/40 bg-cream px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xl font-bold tracking-[0.14em] text-terracotta">
            {coupon.code}
          </span>
          <button
            type="button"
            onClick={copyCode}
            className="rounded-full bg-espresso px-3.5 py-1.5 text-xs font-semibold text-cream transition hover:bg-cocoa"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>

      <div className="mt-5 space-y-1.5 text-xs text-cocoa/70">
        <p>
          <span className="font-semibold text-espresso">Offer:</span>{" "}
          {discountLabel(coupon)}
        </p>
        <p>
          <span className="font-semibold text-espresso">Valid:</span>{" "}
          {formatDateShort(coupon.startDate)} – {formatDateShort(coupon.endDate)} ·
          Today is {formatDateShort(today)}
        </p>
        {coupon.maxUses !== null && (
          <p>
            <span className="font-semibold text-espresso">Redemptions:</span>{" "}
            {Math.max(0, coupon.maxUses - coupon.usedCount)} remaining
          </p>
        )}
      </div>

      <div className="mt-6 pt-2">
        {available ? (
          <Link
            href={`/book?coupon=${encodeURIComponent(coupon.code)}`}
            className="block w-full rounded-full bg-espresso py-3 text-center text-sm font-semibold text-cream transition hover:bg-cocoa"
          >
            Book with this code →
          </Link>
        ) : (
          <span className="block w-full rounded-full bg-sand py-3 text-center text-sm font-medium text-cocoa/60">
            Currently unavailable
          </span>
        )}
      </div>
    </article>
  );
}
