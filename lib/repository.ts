import { WEEKDAYS } from "@/lib/hours";
import {
  BookingModel,
  CouponModel,
  DayHoursModel,
  MenuItemModel,
  toMongo,
  toPlain,
  UserModel,
} from "@/lib/models";
import { ensureSeeded } from "@/lib/mongodb";
import { createSeedData } from "@/lib/seed";
import type {
  Booking,
  BookingStatus,
  Coupon,
  DayHours,
  MenuItem,
  User,
  Weekday,
} from "@/lib/types";

function isBuildPhase(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

async function db(): Promise<void> {
  // Static prerendering at build time should not require a live database.
  if (isBuildPhase()) return;
  await ensureSeeded();
}

/**
 * Catalog reads power public pages and chat context. During builds or a
 * database outage, serve static seed data so they never break the site.
 */
async function readCatalog<T>(
  label: string,
  load: () => Promise<T>,
  fallback: () => T,
): Promise<T> {
  if (isBuildPhase()) return fallback();
  try {
    return await load();
  } catch (error) {
    console.error(
      `[db] ${label} unavailable; serving seed data:`,
      error instanceof Error ? error.message : error,
    );
    return fallback();
  }
}

function isDuplicateKey(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

// --- Users ---

export async function getUserByEmail(email: string): Promise<User | null> {
  await db();
  const doc = await UserModel.findOne({ email: email.toLowerCase() }).lean();
  return doc ? toPlain<User>(doc) : null;
}

export async function getUserById(id: string): Promise<User | null> {
  await db();
  const doc = await UserModel.findById(id).lean();
  return doc ? toPlain<User>(doc) : null;
}

export async function createUser(user: User): Promise<User | null> {
  await db();
  try {
    await UserModel.create(toMongo(user));
    return user;
  } catch (error) {
    if (isDuplicateKey(error)) return null;
    throw error;
  }
}

// --- Menu ---

export async function listMenu(): Promise<MenuItem[]> {
  return readCatalog(
    "menu",
    async () => {
      await db();
      const docs = await MenuItemModel.find().sort({ _id: 1 }).lean();
      return docs.map((doc) => toPlain<MenuItem>(doc));
    },
    () => createSeedData().menu,
  );
}

export async function upsertMenuItem(item: MenuItem): Promise<void> {
  await db();
  await MenuItemModel.updateOne(
    { _id: item.id },
    { $set: toMongo(item) },
    { upsert: true },
  );
}

export async function deleteMenuItem(id: string): Promise<void> {
  await db();
  await MenuItemModel.deleteOne({ _id: id });
}

// --- Hours ---

export async function listHours(): Promise<DayHours[]> {
  return readCatalog(
    "hours",
    async () => {
      await db();
      const docs = await DayHoursModel.find().lean();
      const rows = docs.map((doc) => ({
        day: String(doc._id) as Weekday,
        open: String(doc.open),
        close: String(doc.close),
        closed: Boolean(doc.closed),
      }));
      return rows.sort((a, b) => WEEKDAYS.indexOf(a.day) - WEEKDAYS.indexOf(b.day));
    },
    () => createSeedData().hours,
  );
}

export async function replaceHours(hours: DayHours[]): Promise<void> {
  await db();
  await DayHoursModel.bulkWrite(
    hours.map((h) => ({
      updateOne: {
        filter: { _id: h.day },
        update: {
          $set: {
            open: h.open,
            close: h.close,
            closed: h.closed,
          },
        },
        upsert: true,
      },
    })),
  );
}

// --- Coupons ---

export async function listCoupons(): Promise<Coupon[]> {
  return readCatalog(
    "coupons",
    async () => {
      await db();
      const docs = await CouponModel.find().sort({ _id: 1 }).lean();
      return docs.map((doc) => toPlain<Coupon>(doc));
    },
    () => createSeedData().coupons,
  );
}

export async function findCouponByCode(code: string): Promise<Coupon | null> {
  await db();
  const doc = await CouponModel.findOne({ code: code.trim().toUpperCase() }).lean();
  return doc ? toPlain<Coupon>(doc) : null;
}

export async function findCouponById(id: string): Promise<Coupon | null> {
  await db();
  const doc = await CouponModel.findById(id).lean();
  return doc ? toPlain<Coupon>(doc) : null;
}

export async function upsertCoupon(
  coupon: Coupon,
): Promise<{ error?: string }> {
  await db();
  const duplicate = await CouponModel.findOne({
    code: coupon.code,
    _id: { $ne: coupon.id },
  })
    .select({ _id: 1 })
    .lean();
  if (duplicate) return { error: "A coupon with that code already exists." };

  try {
    await CouponModel.updateOne(
      { _id: coupon.id },
      { $set: toMongo(coupon) },
      { upsert: true },
    );
    return {};
  } catch (error) {
    if (isDuplicateKey(error)) {
      return { error: "A coupon with that code already exists." };
    }
    throw error;
  }
}

export async function deleteCoupon(id: string): Promise<void> {
  await db();
  await CouponModel.deleteOne({ _id: id });
}

// --- Bookings ---

export async function listBookings(): Promise<Booking[]> {
  await db();
  if (isBuildPhase()) return [];
  const docs = await BookingModel.find().sort({ createdAt: -1, _id: -1 }).lean();
  return docs.map((doc) => toPlain<Booking>(doc));
}

export async function listBookingsForDate(date: string): Promise<Booking[]> {
  await db();
  const docs = await BookingModel.find({ date }).lean();
  return docs.map((doc) => toPlain<Booking>(doc));
}

export async function createBooking(
  booking: Booking,
  couponId: string | null,
): Promise<void> {
  await db();
  await BookingModel.create(toMongo(booking));
  if (couponId) {
    await CouponModel.updateOne({ _id: couponId }, { $inc: { usedCount: 1 } });
  }
}

export async function setBookingStatus(
  id: string,
  status: BookingStatus,
): Promise<void> {
  await db();
  const existing = await BookingModel.findById(id).lean();
  if (!existing || existing.status === status) return;

  const wasCancelled = existing.status === "cancelled";
  await BookingModel.updateOne({ _id: id }, { $set: { status } });

  if (existing.couponCode) {
    if (status === "cancelled" && !wasCancelled) {
      await CouponModel.updateOne(
        { code: existing.couponCode },
        [{ $set: { usedCount: { $max: [0, { $subtract: ["$usedCount", 1] }] } } }],
        { updatePipeline: true },
      );
    } else if (status !== "cancelled" && wasCancelled) {
      await CouponModel.updateOne(
        { code: existing.couponCode },
        { $inc: { usedCount: 1 } },
      );
    }
  }
}

export async function cancelUserBooking(
  id: string,
  userId: string,
): Promise<void> {
  await db();
  const existing = await BookingModel.findOne({ _id: id, userId }).lean();
  if (!existing || existing.status === "cancelled") return;

  await BookingModel.updateOne({ _id: id }, { $set: { status: "cancelled" } });
  if (existing.couponCode) {
    await CouponModel.updateOne(
      { code: existing.couponCode },
      [{ $set: { usedCount: { $max: [0, { $subtract: ["$usedCount", 1] }] } } }],
      { updatePipeline: true },
    );
  }
}
