import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import {
  listBookings,
  listCoupons,
  listHours,
  listMenu,
} from "@/lib/repository";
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
  return listMenu();
}

export async function getHours(): Promise<DayHours[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.hours);
  return listHours();
}

export async function getCoupons(): Promise<Coupon[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.coupons);
  return listCoupons();
}

export async function getBookings(): Promise<Booking[]> {
  "use cache";
  cacheLife({ stale: 0, revalidate: 0, expire: 60 });
  cacheTag(CACHE_TAGS.bookings);
  return listBookings();
}
