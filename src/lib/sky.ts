/** Sun and moon for Tarapith, calculated rather than looked up. */
import { istDate, addDays, IST_OFFSET_MS } from "./dates.ts";

export const TARAPITH = { lat: 24.11, lon: 87.8 };
const rad = Math.PI / 180;

/** Solar declination (radians) and equation of time (minutes), NOAA approximation. */
function solar(date: string) {
  const start = Date.parse(`${date.slice(0, 4)}-01-01T00:00:00Z`);
  const day = (Date.parse(`${date}T00:00:00Z`) - start) / 86400_000;
  const g = ((2 * Math.PI) / 365) * (day + 0.25);
  const eq =
    229.18 *
    (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl =
    0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  return { eq, decl };
}

/** Sun height above the horizon in degrees at an IST clock hour (0–24). */
export function sunAltitude(date: string, hour: number): number {
  const { eq, decl } = solar(date);
  const solarMinutes = hour * 60 + eq + 4 * TARAPITH.lon - 330;
  const ha = (solarMinutes / 4 - 180) * rad;
  const lat = TARAPITH.lat * rad;
  return Math.asin(Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha)) / rad;
}

/** Sunrise and sunset as IST clock hours. */
export function sunTimes(date: string): { rise: number; set: number } {
  const { eq, decl } = solar(date);
  const lat = TARAPITH.lat * rad;
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat) * Math.cos(decl)) - Math.tan(lat) * Math.tan(decl)) / rad;
  const noon = 720 - 4 * TARAPITH.lon - eq + 330;
  return { rise: (noon - 4 * ha) / 60, set: (noon + 4 * ha) / 60 };
}

export function clock(hour: number): string {
  const m = ((Math.round(hour * 60) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

export function istHour(at: Date = new Date()): number {
  return (((at.getTime() + IST_OFFSET_MS) / 3600_000) % 24 + 24) % 24;
}

/** Moment of the k-th new moon after January 2000 (Meeus, main terms; good to a few minutes). */
function newMoon(k: number): Date {
  const T = k / 1236.85;
  const jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T;
  const E = 1 - 0.002516 * T;
  const M = (2.5534 + 29.1053567 * k) * rad;
  const Mp = (201.5643 + 385.81693528 * k + 0.0107582 * T * T) * rad;
  const F = (160.7108 + 390.67050284 * k - 0.0016118 * T * T) * rad;
  const O = (124.7746 - 1.56375588 * k) * rad;
  const c =
    -0.4072 * Math.sin(Mp) + 0.17241 * E * Math.sin(M) + 0.01608 * Math.sin(2 * Mp) + 0.01039 * Math.sin(2 * F) +
    0.00739 * E * Math.sin(Mp - M) - 0.00514 * E * Math.sin(Mp + M) + 0.00208 * E * E * Math.sin(2 * M) -
    0.00111 * Math.sin(Mp - 2 * F) - 0.00057 * Math.sin(Mp + 2 * F) + 0.00056 * E * Math.sin(2 * Mp + M) -
    0.00042 * Math.sin(3 * Mp) + 0.00042 * E * Math.sin(M + 2 * F) + 0.00038 * E * Math.sin(M - 2 * F) -
    0.00024 * E * Math.sin(2 * Mp - M) - 0.00017 * Math.sin(O);
  const deltaT = 70 / 86400;
  return new Date((jde + c - deltaT - 2440587.5) * 86400_000);
}

/** IST dates on which the new moon falls, from `from` for `days` days. */
export function newMoonDates(from: string, days: number): string[] {
  const end = addDays(from, days);
  const out: string[] = [];
  let k = Math.floor((Date.parse(`${from}T00:00:00Z`) - Date.UTC(2000, 0, 6)) / 86400_000 / 29.530588861) - 1;
  for (;;) {
    const d = istDate(newMoon(k++));
    if (d >= end) return out;
    if (d >= from) out.push(d);
  }
}

/** Great-circle distance (km) and compass bearing (degrees) from Tarapith. */
export function fromTarapith(lat: number, lon: number): { km: number; bearing: number } {
  const a = TARAPITH.lat * rad, b = lat * rad, dl = (lon - TARAPITH.lon) * rad;
  const h = Math.sin((b - a) / 2) ** 2 + Math.cos(a) * Math.cos(b) * Math.sin(dl / 2) ** 2;
  const bearing = Math.atan2(Math.sin(dl) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(dl));
  return { km: 12742 * Math.asin(Math.sqrt(h)), bearing: (bearing / rad + 360) % 360 };
}
