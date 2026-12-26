"use server";

import { updateTag } from "next/cache";
import { requireUser } from "@/lib/auth";
import { evaluateCoupon, type CouponEvaluation } from "@/lib/coupons";
import { CACHE_TAGS } from "@/lib/data";
import { generateTimeSlots, hoursForDate, puneNow, remainingSlots } from "@/lib/hours";
import {
  cancelUserBooking,
  createBooking,
  findCouponByCode,
  listBookingsForDate,
  listHours,
} from "@/lib/repository";
import type { ActionState, Booking } from "@/lib/types";

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function validateCouponAction(
  code: string,
  date: string,
  guests: number,
): Promise<CouponEvaluation> {
  const coupon = await findCouponByCode(code);
  return evaluateCoupon(coupon ?? undefined, { date, guests });
}

export async function getAvailabilityAction(date: string): Promise<{
  closed: boolean;
  slots: string[];
  booked: Record<string, number>;
}> {
  const [hours, bookings] = await Promise.all([
    listHours(),
    listBookingsForDate(date),
  ]);
  const dayHours = hoursForDate(hours, date);
  const booked: Record<string, number> = {};
  for (const booking of bookings) {
    if (booking.date === date && booking.status !== "cancelled") {
      booked[booking.time] = (booked[booking.time] ?? 0) + 1;
    }
  }
  return {
    closed: !dayHours || dayHours.closed,
    slots: generateTimeSlots(dayHours),
    booked,
  };
}

export async function createBookingAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  let user;
  try {
    user = await requireUser();
  } catch {
    return { error: "Please sign in to book a table." };
  }

  const name = text(formData, "name") || user.name;
  const phone = text(formData, "phone").replace(/[^\d+]/g, "");
  const date = text(formData, "date");
  const time = text(formData, "time");
  const guests = Number(text(formData, "guests"));
  const notes = text(formData, "notes").slice(0, 400);
  const couponCode = text(formData, "couponCode").toUpperCase();

  if (!name || name.length < 2) return { error: "Please enter your name." };
  if (phone.length < 10) return { error: "Please enter a valid phone number." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Please choose a valid date." };
  if (date < puneNow().dateStr) return { error: "Please choose today or a future date." };
  if (!Number.isInteger(guests) || guests < 1 || guests > 12) {
    return { error: "Please choose between 1 and 12 guests." };
  }

  const [hours, bookings] = await Promise.all([
    listHours(),
    listBookingsForDate(date),
  ]);
  const dayHours = hoursForDate(hours, date);
  if (!dayHours || dayHours.closed) {
    return { error: "We're closed on that day. Please pick another date." };
  }
  if (!generateTimeSlots(dayHours).includes(time)) {
    return { error: "Please choose an available time slot." };
  }
  if (remainingSlots(bookings, date, time) === 0) {
    return { error: "That time slot is now full. Please choose another time." };
  }

  let discountLabel: string | null = null;
  let usedCouponId: string | null = null;
  if (couponCode) {
    const coupon = await findCouponByCode(couponCode);
    const evaluation = evaluateCoupon(coupon ?? undefined, { date, guests });
    if (!evaluation.valid) return { error: evaluation.reason };
    discountLabel = evaluation.discountLabel!;
    usedCouponId = coupon!.id;
  }

  const confirmationCode = `BB-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  const booking: Booking = {
    id: `b-${crypto.randomUUID()}`,
    confirmationCode,
    userId: user.id,
    name,
    email: user.email,
    phone,
    date,
    time,
    guests,
    notes,
    couponCode: couponCode || null,
    discountLabel,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  await createBooking(booking, usedCouponId);

  updateTag(CACHE_TAGS.bookings);
  if (usedCouponId) updateTag(CACHE_TAGS.coupons);

  return {
    success: "Your table is reserved! Show your confirmation code when you arrive.",
    confirmationCode,
  };
}

export async function cancelBookingAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = text(formData, "bookingId");

  await cancelUserBooking(id, user.id);

  updateTag(CACHE_TAGS.bookings);
  updateTag(CACHE_TAGS.coupons);
}
