import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import { addDays, istDate } from "../src/lib/dates.ts";
import { allow, availability, cleanPhone, createBooking, getBooking, listBookings, setStatus, BookingError } from "../src/lib/booking.ts";
import { Nights, Bookings } from "../src/lib/models.ts";

let server: MongoMemoryReplSet;
before(async () => {
  server = await MongoMemoryReplSet.create({ replSet: { count: 1 }, instanceOpts: [{ launchTimeout: 120_000 }] });
  process.env.MONGODB_URI = server.getUri("test");
});
after(async () => {
  await mongoose.disconnect();
  await server.stop();
});

const day = (n: number) => addDays(istDate(), n);
const input = (o = {}) => ({
  roomSlug: "group-room", checkIn: day(10), checkOut: day(12), rooms: 1, guests: 4, name: "Test Guest", phone: "9800000001", ...o,
});
const left = async (a: number, b: number, slug = "group-room") =>
  (await availability({ checkIn: day(a), checkOut: day(b) })).find((o) => o.room.slug === slug)!.left;

test("phone numbers", () => {
  assert.equal(cleanPhone("+91 98000-00001"), "9800000001");
  assert.equal(cleanPhone("09800000001"), "9800000001");
  assert.equal(cleanPhone("9198000001"), "9198000001");
  assert.equal(cleanPhone("12345"), null);
});

test("booking takes the nights, checkout day stays free, cancelling returns them once", async () => {
  assert.equal(await left(10, 12), 3);
  const b = await createBooking(input({ rooms: 2, guests: 8 }));
  assert.equal(b.total, 3600 * 2 * 2);
  assert.equal(await left(10, 12), 1);
  assert.equal(await left(12, 13), 3);
  await setStatus(b.ref, "cancelled");
  await assert.rejects(setStatus(b.ref, "cancelled"), BookingError);
  assert.equal(await left(10, 12), 3);
  assert.equal((await getBooking(b.ref))!.status, "cancelled");
});

test("25 people booking the last 3 rooms at once: exactly 3 succeed", async () => {
  const results = await Promise.allSettled(
    Array.from({ length: 25 }, (_, i) => createBooking(input({ checkIn: day(20), checkOut: day(23), phone: `98000010${10 + i}` }))),
  );
  const ok = results.filter((r) => r.status === "fulfilled").length;
  const other = results.filter((r) => r.status === "rejected" && !(r.reason instanceof BookingError));
  assert.deepEqual(other, []);
  assert.equal(ok, 3);
  assert.equal((await Nights.findById(`group-room|${day(21)}`).lean())!.booked, 3);
});

test("a stay that fails on its last night leaves nothing behind", async () => {
  await createBooking(input({ checkIn: day(32), checkOut: day(33), rooms: 3, guests: 3, phone: "9800000002" }));
  await assert.rejects(createBooking(input({ checkIn: day(30), checkOut: day(33), phone: "9800000003" })), BookingError);
  assert.equal(await left(30, 32), 3);
  assert.equal(await Bookings.countDocuments({ phone: "9800000003" }), 0);
});

test("bad input is refused", async () => {
  for (const o of [
    { checkIn: day(-1) }, { checkOut: day(10) }, { checkOut: day(40) }, { checkIn: day(400), checkOut: day(401) },
    { name: " " }, { phone: "123" }, { email: "nope" }, { rooms: 0 }, { rooms: 1.5 }, { guests: 7 }, { roomSlug: "penthouse" },
  ]) await assert.rejects(createBooking(input(o)), BookingError, JSON.stringify(o));
});

test("one number can hold three upcoming online bookings", async () => {
  const mk = (i: number) => createBooking(input({ roomSlug: "ac-double-room", guests: 1, checkIn: day(50 + i), checkOut: day(51 + i), phone: "9800000009" }));
  for (let i = 0; i < 3; i++) await mk(i);
  await assert.rejects(mk(3), BookingError);
});

test("status only moves forward", async () => {
  const b = await createBooking(input({ checkIn: day(60), checkOut: day(61), phone: "9800000010" }), "desk");
  await assert.rejects(setStatus(b.ref, "checked_out"), BookingError);
  await setStatus(b.ref, "checked_in");
  await assert.rejects(setStatus(b.ref, "cancelled"), BookingError);
  assert.equal((await setStatus(b.ref, "checked_out")).status, "checked_out");
});

test("a guest who overstays is still listed", async () => {
  const b = await createBooking(input({ checkIn: day(0), checkOut: day(1), phone: "9800000011" }), "desk");
  await setStatus(b.ref, "checked_in");
  await Bookings.updateOne({ ref: b.ref }, { checkIn: day(-3), checkOut: day(-1) });
  assert.ok((await listBookings({})).some((x) => x.ref === b.ref));
  assert.ok(!(await listBookings({ view: "past" })).some((x) => x.ref === b.ref));
  assert.equal((await listBookings({ text: "(" })).length, 0);
});

test("rate limit", async () => {
  const r = [];
  for (let i = 0; i < 4; i++) r.push(await allow("t", 3, 3600));
  assert.deepEqual(r, [true, true, true, false]);
});
