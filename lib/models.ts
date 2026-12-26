import mongoose, { Schema, type SchemaOptions } from "mongoose";

const SCHEMA_OPTIONS: SchemaOptions = {
  versionKey: false,
  timestamps: false,
};

const ID_FIELD = { type: String, required: true };

const userSchema = new Schema(
  {
    _id: ID_FIELD,
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["customer", "admin"], required: true },
    createdAt: { type: String, required: true },
  },
  SCHEMA_OPTIONS,
);

const menuItemSchema = new Schema(
  {
    _id: ID_FIELD,
    name: { type: String, required: true },
    category: {
      type: String,
      enum: [
        "Signature Coffee",
        "Filter & Chai",
        "All-Day Breakfast",
        "Bakes & Desserts",
        "Savoury Bites",
      ],
      required: true,
    },
    price: { type: Number, required: true },
    description: { type: String, required: true },
    tags: { type: [String], default: [] },
    image: { type: String, required: true },
    available: { type: Boolean, default: true },
  },
  SCHEMA_OPTIONS,
);

const dayHoursSchema = new Schema(
  {
    _id: ID_FIELD,
    day: {
      type: String,
      enum: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      required: true,
      unique: true,
    },
    open: { type: String, required: true },
    close: { type: String, required: true },
    closed: { type: Boolean, default: false },
  },
  SCHEMA_OPTIONS,
);

const couponSchema = new Schema(
  {
    _id: ID_FIELD,
    code: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    type: { type: String, enum: ["percent", "flat"], required: true },
    value: { type: Number, required: true },
    maxDiscount: { type: Number, default: null },
    minGuests: { type: Number, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    maxUses: { type: Number, default: null },
    usedCount: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  SCHEMA_OPTIONS,
);

const bookingSchema = new Schema(
  {
    _id: ID_FIELD,
    confirmationCode: { type: String, required: true },
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    date: { type: String, required: true, index: true },
    time: { type: String, required: true },
    guests: { type: Number, required: true },
    notes: { type: String, default: "" },
    couponCode: { type: String, default: null },
    discountLabel: { type: String, default: null },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      required: true,
    },
    createdAt: { type: String, required: true },
  },
  SCHEMA_OPTIONS,
);

bookingSchema.index({ date: 1, time: 1 });

type PlainDoc = Record<string, unknown>;

function getModel(name: string, schema: Schema): mongoose.Model<PlainDoc> {
  return (
    (mongoose.models[name] as mongoose.Model<PlainDoc> | undefined) ??
    mongoose.model<PlainDoc>(name, schema)
  );
}

export const UserModel = getModel("User", userSchema);
export const MenuItemModel = getModel("MenuItem", menuItemSchema);
export const DayHoursModel = getModel("DayHours", dayHoursSchema);
export const CouponModel = getModel("Coupon", couponSchema);
export const BookingModel = getModel("Booking", bookingSchema);

/** Map a Mongoose document (or lean object) with string _id to a plain app object with id. */
export function toPlain<T extends { id: string }>(doc: unknown): T {
  const obj =
    doc && typeof doc === "object" && "toObject" in doc && typeof doc.toObject === "function"
      ? (doc.toObject() as Record<string, unknown>)
      : (doc as Record<string, unknown>);
  const { _id, ...rest } = obj;
  if ("__v" in rest) delete rest.__v;
  return { ...rest, id: _id } as T;
}

/** Map an app object with id to a Mongo document with string _id. */
export function toMongo<T extends { id: string }>(
  obj: T,
): Record<string, unknown> {
  const { id, ...rest } = obj;
  return { _id: id, ...rest };
}
