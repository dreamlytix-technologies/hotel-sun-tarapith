import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

const ADMIN = "hs_admin", GUEST = "hs_bookings";
const ADMIN_HOURS = 12;

function secret(): string {
  const s = process.env.AUTH_SECRET ?? "";
  if (s.length >= 32) return s;
  if (!process.env.MONGODB_URI && process.env.USE_MEMORY_DB !== "true") {
    return "hotel-sun-tarapith-static-demo-secret-key-2026";
  }
  throw new Error("AUTH_SECRET must be set to at least 32 characters. See README.md.");
}

const sha = (v: string) => createHash("sha256").update(v).digest();
const same = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));
const mac = (use: string, v: string) => createHmac("sha256", secret()).update(`${use}:${v}`).digest("base64url");
const seal = (use: string, v: string) => `${v}.${mac(use, v)}`;

function open(use: string, sealed: string | undefined): string | null {
  const cut = sealed?.lastIndexOf(".") ?? -1;
  if (!sealed || cut < 0) return null;
  const v = sealed.slice(0, cut);
  return same(sealed.slice(cut + 1), mac(use, v)) ? v : null;
}

const base = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" } as const;

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
}

/* Hotel desk */

export function passwordOk(given: string): boolean {
  const real = process.env.ADMIN_PASSWORD || (!process.env.MONGODB_URI && process.env.USE_MEMORY_DB !== "true" ? "hotelsundemo" : "");
  if (real.length < 10) throw new Error("ADMIN_PASSWORD must be set to at least 10 characters. See README.md.");
  return same(given, real);
}

// The password is part of the signature, so changing it signs everybody out.
const adminUse = () => `admin:${process.env.ADMIN_PASSWORD || "hotelsundemo"}`;

export async function signIn() {
  const until = Date.now() + ADMIN_HOURS * 3600_000;
  (await cookies()).set(ADMIN, seal(adminUse(), String(until)), { ...base, maxAge: ADMIN_HOURS * 3600 });
}

export async function signOut() {
  (await cookies()).delete(ADMIN);
}

export async function isAdmin(): Promise<boolean> {
  return Number(open(adminUse(), (await cookies()).get(ADMIN)?.value) ?? 0) > Date.now();
}

/** Call first in every admin page and admin action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

/* Guests: which bookings this browser has made or proved it knows */

async function guestRefs(): Promise<string[]> {
  return open("guest", (await cookies()).get(GUEST)?.value)?.split(",").filter(Boolean) ?? [];
}

export async function rememberBooking(ref: string) {
  const refs = [ref, ...(await guestRefs()).filter((r) => r !== ref)].slice(0, 10);
  (await cookies()).set(GUEST, seal("guest", refs.join(",")), { ...base, maxAge: 180 * 86400 });
}

export const knowsBooking = async (ref: string) => (await guestRefs()).includes(ref);
