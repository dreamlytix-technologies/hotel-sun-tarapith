import "server-only";
import { randomInt } from "node:crypto";
import { addDays, eachNight, istDate } from "./dates.ts";
import type { Booking, Room, Status } from "./models.ts";
import { sampleRooms } from "./seed.ts";

interface DemoState {
  rooms: Room[];
  bookings: Booking[];
  nights: Map<string, number>;
  hits: Map<string, { n: number; exp: number }>;
}

const g = globalThis as unknown as { __hotelSunDemo?: DemoState };

const nightId = (slug: string, date: string) => `${slug}|${date}`;

function initDemo(): DemoState {
  const today = istDate();
  const rooms = sampleRooms.map((r) => ({ ...r, features: [...r.features], beds: [...r.beds], photos: [...r.photos] }));
  const bookings: Booking[] = [
    {
      ref: "HSDEMO1",
      roomSlug: "ac-double-room",
      roomName: "AC double room",
      checkIn: today,
      checkOut: addDays(today, 2),
      nights: 2,
      rooms: 1,
      guests: 2,
      name: "Anirban Chatterjee",
      phone: "9830000001",
      email: "anirban@example.com",
      arrival: "12 noon to 4 pm",
      note: "Early morning darshan",
      rate: 1800,
      total: 3600,
      status: "confirmed",
      source: "online",
      createdAt: new Date(),
    },
    {
      ref: "HSDEMO2",
      roomSlug: "ac-family-room",
      roomName: "AC family room",
      checkIn: addDays(today, 1),
      checkOut: addDays(today, 3),
      nights: 2,
      rooms: 1,
      guests: 4,
      name: "Subrata Mukherjee",
      phone: "9830000002",
      email: "",
      arrival: "Before noon",
      note: "",
      rate: 2800,
      total: 5600,
      status: "confirmed",
      source: "desk",
      createdAt: new Date(),
    },
  ];
  const nights = new Map<string, number>();
  for (const b of bookings) {
    for (const d of eachNight(b.checkIn, b.checkOut)) {
      const id = nightId(b.roomSlug, d);
      nights.set(id, (nights.get(id) ?? 0) + b.rooms);
    }
  }
  return { rooms, bookings, nights, hits: new Map() };
}

export function demoStore(): DemoState {
  g.__hotelSunDemo ??= initDemo();
  return g.__hotelSunDemo;
}

const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const makeDemoRef = () => "HS" + Array.from({ length: 7 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export function demoAllow(key: string, limit: number, seconds: number): boolean {
  const s = demoStore();
  const now = Date.now();
  const slot = Math.floor(now / 1000 / seconds);
  const id = `${key}|${slot}`;
  const cur = s.hits.get(id);
  if (!cur || cur.exp <= now) {
    s.hits.set(id, { n: 1, exp: (slot + 1) * seconds * 1000 });
    return true;
  }
  cur.n += 1;
  return cur.n <= limit;
}

export function demoListBookings(q: { text?: string; view?: string }): Booking[] {
  const today = istDate();
  const text = q.text?.trim().toLowerCase().slice(0, 60) ?? "";
  let list = demoStore().bookings.filter((b) => {
    if (q.view === "cancelled") return b.status === "cancelled" || b.status === "no_show";
    if (q.view === "past") return b.checkOut < today && (b.status === "confirmed" || b.status === "checked_out");
    if (q.view !== "all") return b.status === "checked_in" || (b.status === "confirmed" && b.checkOut >= today);
    return true;
  });
  if (text) {
    list = list.filter((b) => b.ref.toLowerCase().includes(text) || b.name.toLowerCase().includes(text) || b.phone.includes(text));
  }
  const dir = q.view === "past" || q.view === "cancelled" || q.view === "all" ? -1 : 1;
  return [...list].sort((a, b) => (a.checkIn < b.checkIn ? -dir : a.checkIn > b.checkIn ? dir : 0));
}

export function demoUpdateRoom(slug: string, patch: Partial<Room>): boolean {
  const r = demoStore().rooms.find((x) => x.slug === slug);
  if (!r) return false;
  Object.assign(r, patch);
  return true;
}

export function demoSetStatus(ref: string, to: Status, nextMap: Record<Status, Status[]>): Booking | null {
  const s = demoStore();
  const b = s.bookings.find((x) => x.ref === ref);
  if (!b || !nextMap[b.status].includes(to)) return null;
  b.status = to;
  if (to === "cancelled" || to === "no_show") {
    for (const d of eachNight(b.checkIn, b.checkOut)) {
      const id = nightId(b.roomSlug, d);
      s.nights.set(id, Math.max(0, (s.nights.get(id) ?? 0) - b.rooms));
    }
  }
  return { ...b };
}
