import "server-only";
import { randomInt } from "node:crypto";
import mongoose, { type ClientSession } from "mongoose";
import { connectDB, isDemoMode } from "./db.ts";
import { demoAllow, demoListBookings, demoSetStatus, demoStore, demoUpdateRoom, makeDemoRef } from "./demo_store.ts";
import { Bookings, Hits, Nights, Rooms, type Booking, type Room, type Status } from "./models.ts";
import { addDays, eachNight, isDate, istDate, nightsBetween } from "./dates.ts";
import { site } from "./site.ts";

/** A problem the guest can fix; the message is shown to them as it is. */
export class BookingError extends Error {
  field?: string;
  constructor(message: string, field?: string) {
    super(message);
    this.field = field;
  }
}

export interface Stay { checkIn: string; checkOut: string }
export interface BookingInput extends Stay {
  roomSlug: string;
  rooms: number;
  guests: number;
  name: string;
  phone: string;
  email?: string;
  arrival?: string;
  note?: string;
}

const nightId = (slug: string, date: string) => `${slug}|${date}`;

export function checkStay({ checkIn, checkOut }: Stay): void {
  if (!isDate(checkIn) || !isDate(checkOut)) throw new BookingError("Choose your check-in and check-out dates.", "dates");
  const today = istDate();
  if (checkIn < today) throw new BookingError("The check-in date has passed. Choose a later date.", "dates");
  const n = nightsBetween(checkIn, checkOut);
  if (n < 1) throw new BookingError("Check-out must be after check-in.", "dates");
  if (n > site.maxNights) throw new BookingError(`Online bookings are for up to ${site.maxNights} nights.`, "dates");
  if (checkIn > addDays(today, site.bookAheadDays)) {
    throw new BookingError("Those dates are too far ahead to book yet.", "dates");
  }
}

/** Indian mobile number as ten digits, or null. Accepts +91, 91, a leading 0, spaces and dashes. */
export function cleanPhone(v: string): string | null {
  const d = v.replace(/[\s()+.-]/g, "").replace(/^(?:0091|91(?=\d{10}$)|0(?=\d{10}$))/, "");
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

export async function listRooms(all = false): Promise<Room[]> {
  if (isDemoMode()) {
    return demoStore().rooms.filter((r) => all || r.active).sort((a, b) => a.order - b.order);
  }
  await connectDB();
  return Rooms.find(all ? {} : { active: true }, { _id: 0, __v: 0 }).sort({ order: 1 }).lean<Room[]>();
}

export async function getRoom(slug: string): Promise<Room | null> {
  if (isDemoMode()) {
    return demoStore().rooms.find((r) => r.slug === slug && r.active) ?? null;
  }
  await connectDB();
  return Rooms.findOne({ slug, active: true }, { _id: 0, __v: 0 }).lean<Room>();
}

/** Booked counts for each room type and date. */
export async function bookedCounts(slugs: string[], dates: string[]): Promise<Map<string, number>> {
  if (isDemoMode()) {
    const m = new Map<string, number>();
    const nights = demoStore().nights;
    for (const s of slugs) for (const d of dates) {
      const id = nightId(s, d);
      if (nights.has(id)) m.set(id, nights.get(id)!);
    }
    return m;
  }
  await connectDB();
  const ids = slugs.flatMap((s) => dates.map((d) => nightId(s, d)));
  const docs = await Nights.find({ _id: { $in: ids } }).lean();
  return new Map(docs.map((d) => [d._id, d.booked]));
}

export interface Offer { room: Room; left: number }

/** Rooms left for the whole stay: the fullest night decides. */
export async function availability(stay: Stay): Promise<Offer[]> {
  checkStay(stay);
  const rooms = await listRooms();
  const dates = eachNight(stay.checkIn, stay.checkOut);
  const booked = await bookedCounts(rooms.map((r) => r.slug), dates);
  return rooms.map((room) => ({
    room,
    left: Math.max(0, room.total - Math.max(...dates.map((d) => booked.get(nightId(room.slug, d)) ?? 0))),
  }));
}

// No 0/O, 1/I/L: references are read out over the phone.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const makeRef = () => "HS" + Array.from({ length: 7 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

function clean(input: BookingInput) {
  checkStay(input);
  const name = input.name.trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 80) throw new BookingError("Enter the guest's full name.", "name");
  const phone = cleanPhone(input.phone);
  if (!phone) throw new BookingError("Enter a 10-digit Indian mobile number.", "phone");
  const email = (input.email ?? "").trim();
  if (email && (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    throw new BookingError("Check the email address, or leave it empty.", "email");
  }
  if (!Number.isInteger(input.rooms) || input.rooms < 1 || input.rooms > site.maxRooms) {
    throw new BookingError(`Choose between 1 and ${site.maxRooms} rooms.`, "rooms");
  }
  if (!Number.isInteger(input.guests) || input.guests < 1) throw new BookingError("Enter the number of guests.", "guests");
  return {
    name, phone, email,
    arrival: (input.arrival ?? "").trim().slice(0, 40),
    note: (input.note ?? "").trim().slice(0, 500),
  };
}

export async function createBooking(input: BookingInput, source: Booking["source"] = "online"): Promise<Booking> {
  const guest = clean(input);
  if (isDemoMode()) {
    const s = demoStore();
    if (source === "online") {
      const open = s.bookings.filter((b) => b.phone === guest.phone && b.status === "confirmed" && b.checkOut > istDate()).length;
      if (open >= 3) {
        throw new BookingError("This number already has 3 upcoming bookings. Cancel one first, or contact the hotel.", "phone");
      }
    }
    const room = s.rooms.find((r) => r.slug === input.roomSlug && r.active);
    if (!room) throw new BookingError("That room is not available.");
    if (input.guests > room.sleeps * input.rooms) {
      throw new BookingError(`${room.name} sleeps ${room.sleeps}. For ${input.guests} guests, book ${Math.ceil(input.guests / room.sleeps)} rooms.`, "rooms");
    }
    const dates = eachNight(input.checkIn, input.checkOut);
    for (const d of dates) {
      if ((s.nights.get(nightId(room.slug, d)) ?? 0) > room.total - input.rooms) {
        throw new BookingError("Those rooms were just taken. Choose another room or different dates.", "soldout");
      }
    }
    for (const d of dates) {
      const id = nightId(room.slug, d);
      s.nights.set(id, (s.nights.get(id) ?? 0) + input.rooms);
    }
    const doc: Booking = {
      ref: makeDemoRef(),
      roomSlug: room.slug, roomName: room.name,
      checkIn: input.checkIn, checkOut: input.checkOut, nights: dates.length,
      rooms: input.rooms, guests: input.guests, ...guest,
      rate: room.rate, total: room.rate * input.rooms * dates.length,
      status: "confirmed", source, createdAt: new Date(),
    };
    s.bookings.push(doc);
    return { ...doc };
  }
  await connectDB();

  if (source === "online") {
    const open = await Bookings.countDocuments({ phone: guest.phone, status: "confirmed", checkOut: { $gt: istDate() } });
    if (open >= 3) {
      throw new BookingError("This number already has 3 upcoming bookings. Cancel one first, or contact the hotel.", "phone");
    }
  }

  const dates = eachNight(input.checkIn, input.checkOut);
  // Create the night rows first, outside the transaction, so that inside it every change is a plain conditional update.
  const upserts = dates.map((d) => ({
    updateOne: { filter: { _id: nightId(input.roomSlug, d) }, update: { $setOnInsert: { booked: 0 } }, upsert: true },
  }));
  if (!(await Rooms.exists({ slug: input.roomSlug, active: true }))) throw new BookingError("That room is not available.");
  await Nights.bulkWrite(upserts, { ordered: false }).catch((e: { code?: number }) => {
    if (e.code !== 11000) throw e; // another guest created the same row a moment earlier
  });

  return mongoose.connection.transaction(async (session) => {
    const room = await Rooms.findOne({ slug: input.roomSlug, active: true }).session(session).lean<Room>();
    if (!room) throw new BookingError("That room is not available.");
    if (input.guests > room.sleeps * input.rooms) {
      throw new BookingError(
        `${room.name} sleeps ${room.sleeps}. For ${input.guests} guests, book ${Math.ceil(input.guests / room.sleeps)} rooms.`,
        "rooms",
      );
    }
    for (const d of dates) {
      const r = await Nights.updateOne(
        { _id: nightId(room.slug, d), booked: { $lte: room.total - input.rooms } },
        { $inc: { booked: input.rooms } },
        { session },
      );
      if (r.modifiedCount !== 1) {
        throw new BookingError("Those rooms were just taken. Choose another room or different dates.", "soldout");
      }
    }
    const [doc] = await Bookings.create(
      [{
        ref: makeRef(),
        roomSlug: room.slug, roomName: room.name,
        checkIn: input.checkIn, checkOut: input.checkOut, nights: dates.length,
        rooms: input.rooms, guests: input.guests, ...guest,
        rate: room.rate, total: room.rate * input.rooms * dates.length,
        status: "confirmed", source,
      }],
      { session },
    );
    return plain(doc.toObject());
  });
}

function plain(b: Booking): Booking {
  return {
    ref: b.ref, roomSlug: b.roomSlug, roomName: b.roomName, checkIn: b.checkIn, checkOut: b.checkOut, nights: b.nights,
    rooms: b.rooms, guests: b.guests, name: b.name, phone: b.phone, email: b.email, arrival: b.arrival, note: b.note,
    rate: b.rate, total: b.total, status: b.status, source: b.source, createdAt: b.createdAt,
  };
}

export async function getBooking(ref: string): Promise<Booking | null> {
  if (isDemoMode()) {
    const b = demoStore().bookings.find((x) => x.ref === ref);
    return b ? { ...b } : null;
  }
  await connectDB();
  const b = await Bookings.findOne({ ref }).lean<Booking>();
  return b && plain(b);
}

/** What each status may become, and whether the nights go back on sale. */
export const NEXT: Record<Status, Status[]> = {
  confirmed: ["checked_in", "cancelled", "no_show"],
  checked_in: ["checked_out"],
  checked_out: [],
  cancelled: [],
  no_show: [],
};

async function release(b: Booking, session: ClientSession) {
  const ids = eachNight(b.checkIn, b.checkOut).map((d) => nightId(b.roomSlug, d));
  await Nights.updateMany({ _id: { $in: ids } }, { $inc: { booked: -b.rooms } }, { session });
}

export async function setStatus(ref: string, to: Status): Promise<Booking> {
  if (isDemoMode()) {
    const b = demoSetStatus(ref, to, NEXT);
    if (!b) throw new BookingError("This booking has already been changed. Reload the page to see its current status.");
    return b;
  }
  await connectDB();
  const from = (Object.keys(NEXT) as Status[]).filter((s) => NEXT[s].includes(to));
  return mongoose.connection.transaction(async (session) => {
    const b = await Bookings.findOneAndUpdate(
      { ref, status: { $in: from } }, { status: to }, { session, returnDocument: "after" },
    ).lean<Booking>();
    if (!b) throw new BookingError("This booking has already been changed. Reload the page to see its current status.");
    if (to === "cancelled" || to === "no_show") await release(b, session);
    return plain(b);
  });
}

export const guestCanCancel = (b: Booking) => b.status === "confirmed" && istDate() < b.checkIn;

export async function listBookings(q: { text?: string; view?: string }): Promise<Booking[]> {
  if (isDemoMode()) return demoListBookings(q);
  await connectDB();
  const today = istDate();
  const filter: Record<string, unknown> = {};
  if (q.view === "cancelled") filter.status = { $in: ["cancelled", "no_show"] };
  else if (q.view === "past") Object.assign(filter, { checkOut: { $lt: today }, status: { $in: ["confirmed", "checked_out"] } });
  else if (q.view !== "all") {
    // A guest who is still in the hotel stays on the list even after the check-out date
    filter.$and = [{ $or: [{ status: "checked_in" }, { status: "confirmed", checkOut: { $gte: today } }] }];
  }
  const text = q.text?.trim().slice(0, 60);
  if (text) {
    const rx = new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ ref: rx }, { name: rx }, { phone: rx }];
  }
  const sort: 1 | -1 = q.view === "past" || q.view === "cancelled" || q.view === "all" ? -1 : 1;
  return (await Bookings.find(filter).sort({ checkIn: sort, createdAt: sort }).limit(200).lean<Booking[]>()).map(plain);
}

/** Count an attempt; false once `limit` is passed inside the window. */
export async function allow(key: string, limit: number, seconds: number): Promise<boolean> {
  if (isDemoMode()) return demoAllow(key, limit, seconds);
  await connectDB();
  const slot = Math.floor(Date.now() / 1000 / seconds);
  const _id = `${key}|${slot}`;
  const update = { $inc: { n: 1 }, $setOnInsert: { expiresAt: new Date((slot + 1) * seconds * 1000) } };
  const run = () => Hits.findOneAndUpdate({ _id }, update, { upsert: true, returnDocument: "after" }).lean();
  const hit = await run().catch(run);
  return (hit?.n ?? 1) <= limit;
}

export async function updateRoomDetails(slug: string, patch: Partial<Room>): Promise<boolean> {
  if (isDemoMode()) return demoUpdateRoom(slug, patch);
  await connectDB();
  const r = await Rooms.updateOne({ slug }, patch);
  return r.matchedCount > 0;
}
