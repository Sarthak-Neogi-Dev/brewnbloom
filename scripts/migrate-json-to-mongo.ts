import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import {
  BookingModel,
  CouponModel,
  DayHoursModel,
  MenuItemModel,
  toMongo,
  UserModel,
} from "@/lib/models";
import { connectDb } from "@/lib/mongodb";
import type { StoreData } from "@/lib/types";

async function main() {
  const file = path.join(process.cwd(), "data", "store.json");
  let data: StoreData;
  try {
    data = JSON.parse(await fs.readFile(file, "utf8")) as StoreData;
  } catch (error) {
    console.error(`Could not read ${file}:`, error);
    process.exitCode = 1;
    return;
  }

  await connectDb();

  await Promise.all([
    UserModel.bulkWrite(
      data.users.map((u) => ({
        updateOne: {
          filter: { _id: u.id },
          update: { $set: toMongo(u) },
          upsert: true,
        },
      })),
    ),
    MenuItemModel.bulkWrite(
      data.menu.map((m) => ({
        updateOne: {
          filter: { _id: m.id },
          update: { $set: toMongo(m) },
          upsert: true,
        },
      })),
    ),
    DayHoursModel.bulkWrite(
      data.hours.map((h) => ({
        updateOne: {
          filter: { _id: h.day },
          update: { $set: { open: h.open, close: h.close, closed: h.closed } },
          upsert: true,
        },
      })),
    ),
    CouponModel.bulkWrite(
      data.coupons.map((c) => ({
        updateOne: {
          filter: { _id: c.id },
          update: { $set: toMongo(c) },
          upsert: true,
        },
      })),
    ),
    BookingModel.bulkWrite(
      data.bookings.map((b) => ({
        updateOne: {
          filter: { _id: b.id },
          update: { $set: toMongo(b) },
          upsert: true,
        },
      })),
    ),
  ]);

  console.log(
    `Imported from ${file}: ${data.users.length} users, ${data.menu.length} menu items, ` +
      `${data.hours.length} hours, ${data.coupons.length} coupons, ${data.bookings.length} bookings.`,
  );
}

main()
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
