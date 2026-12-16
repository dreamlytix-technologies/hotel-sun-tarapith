import mongoose, { Schema, type Model } from "mongoose";

export type Bed = "double" | "single";
export type Cloth = "gamcha" | "kantha" | "taant" | "batik";

export interface Room {
  slug: string;
  name: string;
  summary: string;
  sleeps: number;
  beds: Bed[];
  cloth: Cloth;
  features: string[];
  photos: string[];
  rate: number;
  total: number;
  active: boolean;
  order: number;
}

export const STATUSES = ["confirmed", "checked_in", "checked_out", "cancelled", "no_show"] as const;
export type Status = (typeof STATUSES)[number];

export interface Booking {
  ref: string;
  roomSlug: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  rooms: number;
  guests: number;
  name: string;
  phone: string;
  email: string;
  arrival: string;
  note: string;
  rate: number;
  total: number;
  status: Status;
  source: "online" | "desk";
  createdAt: Date;
}

interface Night { _id: string; booked: number }
interface Hit { _id: string; n: number; expiresAt: Date }

const str = { type: String, default: "" };
const req = { type: String, required: true };
const num = { type: Number, required: true };

const roomSchema = new Schema<Room>({
  slug: { ...req, unique: true },
  name: req,
  summary: str,
  sleeps: num,
  beds: [String],
  cloth: req,
  features: [String],
  photos: [String],
  rate: { ...num, min: 1 },
  total: { ...num, min: 0 },
  active: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
});

const bookingSchema = new Schema<Booking>(
  {
    ref: { ...req, unique: true },
    roomSlug: req,
    roomName: req,
    checkIn: { ...req, index: true },
    checkOut: { ...req, index: true },
    nights: num,
    rooms: num,
    guests: num,
    name: req,
    phone: { ...req, index: true },
    email: str,
    arrival: str,
    note: str,
    rate: num,
    total: num,
    status: { type: String, enum: STATUSES, default: "confirmed" },
    source: { type: String, enum: ["online", "desk"], default: "online" },
  },
  { timestamps: true },
);

const nightSchema = new Schema<Night>({ _id: String, booked: { type: Number, default: 0 } }, { versionKey: false });
const hitSchema = new Schema<Hit>(
  { _id: String, n: Number, expiresAt: { type: Date, expires: 0 } },
  { versionKey: false },
);

function model<T>(name: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[name] as Model<T>) ?? mongoose.model<T>(name, schema);
}

export const Rooms = model("Room", roomSchema);
export const Bookings = model("Booking", bookingSchema);
export const Nights = model("Night", nightSchema);
export const Hits = model("Hit", hitSchema);
