"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { allow, BookingError, createBooking, setStatus } from "@/lib/booking";
import { connectDB } from "@/lib/db";
import { Rooms, STATUSES, type Status } from "@/lib/models";
import { clientIp, passwordOk, requireAdmin, signIn, signOut } from "@/lib/session";

export interface AdminState { error?: string; ok?: string; values?: Record<string, string> }
const text = (f: FormData, k: string) => String(f.get(k) ?? "").slice(0, 600);

export async function loginAction(_: AdminState, f: FormData): Promise<AdminState> {
  if (!(await allow(`login|${await clientIp()}`, 8, 900))) return { error: "Too many tries. Wait 15 minutes and try again." };
  if (!passwordOk(text(f, "password"))) return { error: "That password is not right." };
  await signIn();
  redirect("/admin");
}

export async function logoutAction() {
  await signOut();
  redirect("/admin/login");
}

export async function statusAction(_: AdminState, f: FormData): Promise<AdminState> {
  await requireAdmin();
  const to = text(f, "to") as Status;
  if (!STATUSES.includes(to)) return { error: "Unknown status." };
  try {
    await setStatus(text(f, "ref"), to);
  } catch (e) {
    if (e instanceof BookingError) return { error: e.message };
    throw e;
  }
  revalidatePath("/admin", "layout");
  return {};
}

export async function deskBookingAction(_: AdminState, f: FormData): Promise<AdminState> {
  await requireAdmin();
  const values = Object.fromEntries(["room", "in", "out", "rooms", "guests", "name", "phone", "note"].map((k) => [k, text(f, k)]));
  try {
    const b = await createBooking({
      roomSlug: values.room, checkIn: values.in, checkOut: values.out, rooms: Number(values.rooms), guests: Number(values.guests),
      name: values.name, phone: values.phone, note: values.note,
    }, "desk");
    revalidatePath("/admin", "layout");
    return { ok: `Booked. Reference ${b.ref}, total ₹${b.total.toLocaleString("en-IN")}.` };
  } catch (e) {
    if (e instanceof BookingError) return { error: e.message, values };
    throw e;
  }
}

export async function roomAction(_: AdminState, f: FormData): Promise<AdminState> {
  await requireAdmin();
  const rate = Number(text(f, "rate")), total = Number(text(f, "total"));
  const name = text(f, "name").trim(), summary = text(f, "summary").trim();
  const features = text(f, "features").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 15);
  if (!name || name.length > 60) return { error: "Enter a room name of up to 60 characters." };
  if (!Number.isInteger(rate) || rate < 1 || rate > 200000) return { error: "Enter the rate in whole rupees." };
  if (!Number.isInteger(total) || total < 0 || total > 500) return { error: "Enter how many of these rooms the hotel has." };
  await connectDB();
  const r = await Rooms.updateOne({ slug: text(f, "slug") }, { name, summary, features, rate, total, active: f.get("active") === "on" });
  if (!r.matchedCount) return { error: "That room no longer exists." };
  revalidatePath("/", "layout");
  return { ok: "Saved. New bookings use these details; existing bookings keep their price." };
}
