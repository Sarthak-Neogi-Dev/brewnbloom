import type { Booking, DayHours, Weekday } from "@/lib/types";

export const WEEKDAYS: Weekday[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const SLOT_CAPACITY = 3;
export const LAST_SEATING_MINUTES = 45;

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTime(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatTime12(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m ?? 0).padStart(2, "0")} ${suffix}`;
}

export function weekdayForDate(dateStr: string): Weekday {
  const [y, m, d] = dateStr.split("-").map(Number);
  const index = new Date(Date.UTC(y, (m || 1) - 1, d || 1)).getUTCDay();
  return WEEKDAYS[(index + 6) % 7];
}

export function hoursForDate(hours: DayHours[], dateStr: string): DayHours | undefined {
  const day = weekdayForDate(dateStr);
  return hours.find((h) => h.day === day);
}

export function generateTimeSlots(dayHours: DayHours | undefined): string[] {
  if (!dayHours || dayHours.closed) return [];
  const open = timeToMinutes(dayHours.open);
  const close = timeToMinutes(dayHours.close) - LAST_SEATING_MINUTES;
  const slots: string[] = [];
  for (let t = open; t <= close; t += 30) {
    slots.push(minutesToTime(t));
  }
  return slots;
}

export function puneNow(): { day: Weekday; minutes: number; dateStr: string } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const hour = Number(get("hour")) % 24;
  const minutes = hour * 60 + Number(get("minute"));
  return {
    day: get("weekday") as Weekday,
    minutes,
    dateStr: `${get("year")}-${get("month")}-${get("day")}`,
  };
}

export function puneTodayStr(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export function getOpenStatus(hours: DayHours[]) {
  const now = puneNow();
  const today = hours.find((h) => h.day === now.day);
  if (!today || today.closed) {
    return { isOpen: false, label: "Closed today", today };
  }
  const open = timeToMinutes(today.open);
  const close = timeToMinutes(today.close);
  if (now.minutes >= open && now.minutes < close) {
    return { isOpen: true, label: "Open now", today };
  }
  if (now.minutes < open) {
    return { isOpen: false, label: `Opens at ${formatTime12(today.open)}`, today };
  }
  const nextDay = WEEKDAYS[(WEEKDAYS.indexOf(now.day) + 1) % 7];
  const tomorrow = hours.find((h) => h.day === nextDay);
  return {
    isOpen: false,
    label: tomorrow?.closed
      ? "Closed for the day"
      : `Opens tomorrow at ${formatTime12(tomorrow!.open)}`,
    today,
  };
}

export function remainingSlots(
  bookings: Booking[],
  date: string,
  time: string,
): number {
  const taken = bookings.filter(
    (b) => b.date === date && b.time === time && b.status !== "cancelled",
  ).length;
  return Math.max(0, SLOT_CAPACITY - taken);
}
