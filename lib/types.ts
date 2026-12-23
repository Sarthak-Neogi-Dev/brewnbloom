export type Role = "customer" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
}

export interface SessionPayload {
  userId: string;
  role: Role;
  expiresAt: number;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export type MenuCategory =
  | "Signature Coffee"
  | "Filter & Chai"
  | "All-Day Breakfast"
  | "Bakes & Desserts"
  | "Savoury Bites";

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  tags: string[];
  image: string;
  available: boolean;
}

export type Weekday =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export interface DayHours {
  day: Weekday;
  open: string;
  close: string;
  closed: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  type: "percent" | "flat";
  value: number;
  maxDiscount: number | null;
  minGuests: number;
  startDate: string;
  endDate: string;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
}

export type BookingStatus = "pending" | "confirmed" | "cancelled";

export interface Booking {
  id: string;
  confirmationCode: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  notes: string;
  couponCode: string | null;
  discountLabel: string | null;
  status: BookingStatus;
  createdAt: string;
}

export interface StoreData {
  users: User[];
  menu: MenuItem[];
  hours: DayHours[];
  coupons: Coupon[];
  bookings: Booking[];
}

export interface StorySlide {
  year: string;
  eyebrow: string;
  title: string;
  body: string;
  caption: string;
  image: string;
}

export interface ActionState {
  error?: string;
  errors?: Record<string, string>;
  success?: string;
  confirmationCode?: string;
}
