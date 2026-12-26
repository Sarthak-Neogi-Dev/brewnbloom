import mongoose from "mongoose";
import { getMongoDbName, getMongoUri } from "@/lib/env";
import {
  CouponModel,
  DayHoursModel,
  MenuItemModel,
  toMongo,
  UserModel,
} from "@/lib/models";
import { createSeedData } from "@/lib/seed";

type MongooseState = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  seed: Promise<void> | null;
};

type MongooseGlobal = typeof globalThis & { __bbMongoose?: MongooseState };
const globalMongoose = globalThis as MongooseGlobal;
if (!globalMongoose.__bbMongoose) {
  globalMongoose.__bbMongoose = { conn: null, promise: null, seed: null };
}
const state = globalMongoose.__bbMongoose;

export async function connectDb(): Promise<typeof mongoose> {
  if (state.conn && mongoose.connection.readyState === 1) return state.conn;
  if (!state.promise) {
    const dbName = getMongoDbName();
    state.promise = mongoose
      .connect(getMongoUri(), {
        ...(dbName ? { dbName } : {}),
        serverSelectionTimeoutMS: 5000,
      })
      .then((conn) => {
        state.conn = conn;
        return conn;
      })
      .catch((error) => {
        state.promise = null;
        throw error;
      });
  }
  return state.promise;
}

/** Seeds demo data once when the database has no collections populated. */
export async function ensureSeeded(): Promise<void> {
  if (!state.seed) {
    state.seed = seedIfEmpty().catch((error) => {
      state.seed = null;
      throw error;
    });
  }
  return state.seed;
}

async function seedIfEmpty(): Promise<void> {
  await connectDb();
  const [users, menu, hours, coupons] = await Promise.all([
    UserModel.estimatedDocumentCount(),
    MenuItemModel.estimatedDocumentCount(),
    DayHoursModel.estimatedDocumentCount(),
    CouponModel.estimatedDocumentCount(),
  ]);
  if (users || menu || hours || coupons) return;

  const seed = createSeedData();
  await Promise.all([
    UserModel.bulkWrite(
      seed.users.map((u) => ({
        updateOne: {
          filter: { _id: u.id },
          update: { $setOnInsert: toMongo(u) },
          upsert: true,
        },
      })),
    ),
    MenuItemModel.bulkWrite(
      seed.menu.map((m) => ({
        updateOne: {
          filter: { _id: m.id },
          update: { $setOnInsert: toMongo(m) },
          upsert: true,
        },
      })),
    ),
    DayHoursModel.bulkWrite(
      seed.hours.map((h) => ({
        updateOne: {
          filter: { _id: h.day },
          update: { $setOnInsert: toMongo({ ...h, id: h.day }) },
          upsert: true,
        },
      })),
    ),
    CouponModel.bulkWrite(
      seed.coupons.map((c) => ({
        updateOne: {
          filter: { _id: c.id },
          update: { $setOnInsert: toMongo(c) },
          upsert: true,
        },
      })),
    ),
  ]);
}
