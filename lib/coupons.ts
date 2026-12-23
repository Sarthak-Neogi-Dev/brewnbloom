import type { Coupon } from "@/lib/types";

export interface CouponEvaluation {
  valid: boolean;
  reason?: string;
  discountLabel?: string;
}

export function discountLabel(coupon: Coupon): string {
  if (coupon.type === "percent") {
    return coupon.maxDiscount
      ? `${coupon.value}% off your bill (up to ₹${coupon.maxDiscount})`
      : `${coupon.value}% off your bill`;
  }
  return `₹${coupon.value} off your bill`;
}

export function evaluateCoupon(
  coupon: Coupon | undefined,
  options: { date: string; guests: number },
): CouponEvaluation {
  if (!coupon) return { valid: false, reason: "We couldn't find that coupon code." };
  if (!coupon.active) return { valid: false, reason: "This coupon is no longer active." };
  if (options.date < coupon.startDate) {
    return { valid: false, reason: `Valid from ${coupon.startDate} onwards.` };
  }
  if (options.date > coupon.endDate) {
    return { valid: false, reason: `This coupon expired on ${coupon.endDate}.` };
  }
  if (options.guests < coupon.minGuests) {
    return {
      valid: false,
      reason: `Requires a table of at least ${coupon.minGuests} guests.`,
    };
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return { valid: false, reason: "All redemptions for this coupon have been claimed." };
  }
  return { valid: true, discountLabel: discountLabel(coupon) };
}

export function isCouponCurrentlyAvailable(coupon: Coupon, today: string): boolean {
  return coupon.active && today >= coupon.startDate && today <= coupon.endDate;
}
