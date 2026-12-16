/** Dates are plain "YYYY-MM-DD" strings, always meaning a calendar day in Tarapith (IST, UTC+5:30). */

export const IST_OFFSET_MS = 5.5 * 3600_000;
const DAY = 86400_000;

export function istDate(at: Date = new Date()): string {
  return new Date(at.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

export function isDate(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export function addDays(date: string, n: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  return Math.round((Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / DAY);
}

/** Every night slept: check-in included, check-out excluded. */
export function eachNight(checkIn: string, checkOut: string): string[] {
  return Array.from({ length: Math.max(0, nightsBetween(checkIn, checkOut)) }, (_, i) => addDays(checkIn, i));
}

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { ...o, timeZone: "UTC" });
const short = fmt({ weekday: "short", day: "numeric", month: "short" });
const long = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
const month = fmt({ month: "long", year: "numeric" });
const asUtc = (d: string) => new Date(`${d}T00:00:00Z`);

export const shortDate = (d: string) => short.format(asUtc(d));
export const longDate = (d: string) => long.format(asUtc(d));
export const monthName = (d: string) => month.format(asUtc(d));

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const rupees = (n: number) => inr.format(n);
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
