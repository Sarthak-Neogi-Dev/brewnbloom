import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { readStore } from "@/lib/store";
import type { Booking, Coupon, DayHours, MenuItem } from "@/lib/types";

export const CACHE_TAGS = {
  menu: "bb-menu",
  hours: "bb-hours",
  coupons: "bb-coupons",
  bookings: "bb-bookings",
} as const;

export async function getMenu(): Promise<MenuItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.menu);
  const store = await readStore();
  return store.menu;
}

export async function getHours(): Promise<DayHours[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.hours);
  const store = await readStore();
  return store.hours;
}

export async function getCoupons(): Promise<Coupon[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.coupons);
  const store = await readStore();
  return store.coupons;
}

export async function getBookings(): Promise<Booking[]> {
  "use cache";
  cacheLife({ stale: 0, revalidate: 0, expire: 60 });
  cacheTag(CACHE_TAGS.bookings);
  const store = await readStore();
  return store.bookings;
}
