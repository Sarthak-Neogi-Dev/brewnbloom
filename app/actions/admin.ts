"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/data";
import { timeToMinutes, WEEKDAYS } from "@/lib/hours";
import { PHOTOS } from "@/lib/seed";
import { writeStore } from "@/lib/store";
import type {
  ActionState,
  BookingStatus,
  Coupon,
  DayHours,
  MenuCategory,
  MenuItem,
  Weekday,
} from "@/lib/types";

const CATEGORIES: MenuCategory[] = [
  "Signature Coffee",
  "Filter & Chai",
  "All-Day Breakfast",
  "Bakes & Desserts",
  "Savoury Bites",
];

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function saveMenuItemAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const id = text(formData, "id");
  const name = text(formData, "name");
  const category = text(formData, "category") as MenuCategory;
  const price = Number(text(formData, "price"));
  const description = text(formData, "description");
  const tags = text(formData, "tags")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 4);
  const image = text(formData, "image") || PHOTOS.latte;
  const available = formData.get("available") === "on";

  if (name.length < 2) return { error: "Item name must be at least 2 characters." };
  if (!CATEGORIES.includes(category)) return { error: "Please choose a valid category." };
  if (!Number.isFinite(price) || price <= 0 || price > 100000) {
    return { error: "Please enter a valid price in ₹." };
  }
  if (description.length < 5) return { error: "Please add a short description." };

  await writeStore((store) => {
    const item: MenuItem = {
      id: id || `m-${crypto.randomUUID()}`,
      name,
      category,
      price: Math.round(price),
      description: description.slice(0, 300),
      tags,
      image,
      available,
    };
    if (id) {
      const index = store.menu.findIndex((m) => m.id === id);
      if (index >= 0) store.menu[index] = item;
      else store.menu.push(item);
    } else {
      store.menu.push(item);
    }
  });

  updateTag(CACHE_TAGS.menu);
  return { success: id ? "Menu item updated." : "Menu item added." };
}

export async function deleteMenuItemAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = text(formData, "id");
  await writeStore((store) => {
    store.menu = store.menu.filter((m) => m.id !== id);
  });
  updateTag(CACHE_TAGS.menu);
}

export async function saveHoursAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const nextHours: DayHours[] = [];
  for (const day of WEEKDAYS) {
    const closed = formData.get(`closed_${day}`) === "on";
    const open = text(formData, `open_${day}`) || "08:30";
    const close = text(formData, `close_${day}`) || "22:30";
    if (!/^\d{2}:\d{2}$/.test(open) || !/^\d{2}:\d{2}$/.test(close)) {
      return { error: `Invalid times for ${day}.` };
    }
    if (!closed && timeToMinutes(close) - timeToMinutes(open) < 60) {
      return { error: `${day} must be open for at least 1 hour.` };
    }
    nextHours.push({ day: day as Weekday, open, close, closed });
  }

  await writeStore((store) => {
    store.hours = nextHours;
  });
  updateTag(CACHE_TAGS.hours);
  return { success: "Opening hours saved." };
}

export async function updateBookingStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = text(formData, "bookingId");
  const status = text(formData, "status") as BookingStatus;
  if (!["pending", "confirmed", "cancelled"].includes(status)) return;

  await writeStore((store) => {
    const booking = store.bookings.find((b) => b.id === id);
    if (!booking || booking.status === status) return;
    const wasCancelled = booking.status === "cancelled";
    booking.status = status;
    if (booking.couponCode) {
      const coupon = store.coupons.find((c) => c.code === booking.couponCode);
      if (coupon) {
        if (status === "cancelled" && !wasCancelled) coupon.usedCount = Math.max(0, coupon.usedCount - 1);
        if (status !== "cancelled" && wasCancelled) coupon.usedCount += 1;
      }
    }
  });

  updateTag(CACHE_TAGS.bookings);
  updateTag(CACHE_TAGS.coupons);
}

export async function saveCouponAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const id = text(formData, "id");
  const code = text(formData, "code").toUpperCase().replace(/\s+/g, "");
  const title = text(formData, "title");
  const description = text(formData, "description");
  const type = text(formData, "type") as "percent" | "flat";
  const value = Number(text(formData, "value"));
  const maxDiscountRaw = text(formData, "maxDiscount");
  const maxDiscount = maxDiscountRaw ? Number(maxDiscountRaw) : null;
  const minGuests = Number(text(formData, "minGuests") || 1);
  const startDate = text(formData, "startDate");
  const endDate = text(formData, "endDate");
  const maxUsesRaw = text(formData, "maxUses");
  const maxUses = maxUsesRaw ? Number(maxUsesRaw) : null;
  const active = formData.get("active") === "on";

  if (!/^[A-Z0-9_-]{3,20}$/.test(code)) {
    return { error: "Code must be 3–20 letters, numbers, hyphens or underscores." };
  }
  if (title.length < 3) return { error: "Please add a short offer title." };
  if (type !== "percent" && type !== "flat") return { error: "Choose a discount type." };
  if (!Number.isFinite(value) || value <= 0 || (type === "percent" && value > 100)) {
    return { error: "Please enter a valid discount value." };
  }
  if (maxDiscount !== null && (!Number.isFinite(maxDiscount) || maxDiscount <= 0)) {
    return { error: "Please enter a valid maximum discount." };
  }
  if (!Number.isInteger(minGuests) || minGuests < 1 || minGuests > 12) {
    return { error: "Minimum guests must be between 1 and 12." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate) || endDate < startDate) {
    return { error: "Please enter a valid start and end date." };
  }
  if (maxUses !== null && (!Number.isInteger(maxUses) || maxUses < 1)) {
    return { error: "Maximum uses must be a positive number." };
  }

  const result = await writeStore((store) => {
    const existing = id
      ? store.coupons.find((c) => c.id === id)
      : store.coupons.find((c) => c.code === code);
    if (existing && existing.id !== id) {
      return { error: "A coupon with that code already exists." };
    }
    const coupon: Coupon = {
      id: existing?.id ?? `c-${crypto.randomUUID()}`,
      code,
      title,
      description: description.slice(0, 300),
      type,
      value: Math.round(value),
      maxDiscount: type === "percent" ? maxDiscount : null,
      minGuests,
      startDate,
      endDate,
      maxUses,
      usedCount: existing?.usedCount ?? 0,
      active,
    };
    if (existing) {
      store.coupons[store.coupons.indexOf(existing)] = coupon;
    } else {
      store.coupons.push(coupon);
    }
    return { success: existing ? "Coupon updated." : "Coupon created." };
  });

  if ("error" in result) return { error: result.error };
  updateTag(CACHE_TAGS.coupons);
  return { success: result.success };
}

export async function deleteCouponAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = text(formData, "id");
  await writeStore((store) => {
    store.coupons = store.coupons.filter((c) => c.id !== id);
  });
  updateTag(CACHE_TAGS.coupons);
}
