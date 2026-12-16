import { istDate } from "./dates.ts";
import { BookingError, checkStay } from "./booking.ts";

export type Query = Record<string, string | string[] | undefined>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
export const whole = (v: string, min: number, max: number, or: number) => {
  const n = Number(v);
  return v !== "" && Number.isInteger(n) && n >= min && n <= max ? n : or;
};

/** Reads ?in&out&guests. `problem` says why the dates cannot be used. */
export function readStay(q: Query) {
  const checkIn = one(q.in), checkOut = one(q.out), guests = whole(one(q.guests), 1, 30, 2);
  let problem: string | null = null;
  if (checkIn || checkOut) {
    try {
      checkStay({ checkIn, checkOut });
    } catch (e) {
      if (!(e instanceof BookingError)) throw e;
      problem = e.message;
    }
  }
  return { today: istDate(), checkIn, checkOut, guests, problem, ready: !!checkIn && !!checkOut && !problem };
}
