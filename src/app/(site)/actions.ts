"use server";

import { redirect } from "next/navigation";
import { allow, BookingError, cleanPhone, createBooking, getBooking, guestCanCancel, setStatus } from "@/lib/booking";
import { clientIp, knowsBooking, rememberBooking } from "@/lib/session";

export interface FormState { error?: string; field?: string; values?: Record<string, string> }

const text = (f: FormData, k: string) => String(f.get(k) ?? "").slice(0, 600);

export async function bookAction(_: FormState, f: FormData): Promise<FormState> {
  const values = Object.fromEntries(["name", "phone", "email", "arrival", "note"].map((k) => [k, text(f, k)]));
  if (text(f, "website")) return { error: "The booking could not be made. Please contact the hotel.", values }; // filled only by bots
  let ref: string;
  try {
    if (!(await allow(`book|${await clientIp()}`, 10, 3600))) {
      return { error: "Too many booking attempts from this connection. Try again in an hour.", values };
    }
    const b = await createBooking({
      roomSlug: text(f, "room"), checkIn: text(f, "in"), checkOut: text(f, "out"),
      rooms: Number(text(f, "rooms")), guests: Number(text(f, "guests")),
      name: values.name, phone: values.phone, email: values.email, arrival: values.arrival, note: values.note,
    });
    ref = b.ref;
    await rememberBooking(ref);
  } catch (e) {
    if (e instanceof BookingError) return { error: e.message, field: e.field, values };
    console.error("[book]", e);
    return { error: "Something went wrong on our side. Check My booking before you try again, or contact the hotel.", values };
  }
  redirect(`/booking/${ref}?new=1`);
}

export async function findAction(_: FormState, f: FormData): Promise<FormState> {
  const ref = text(f, "ref").toUpperCase().replace(/[^A-Z0-9]/g, ""), phone = cleanPhone(text(f, "phone"));
  const values = { ref: text(f, "ref"), phone: text(f, "phone") };
  if (!ref || !phone) return { error: "Enter your booking reference and the 10-digit mobile number you booked with.", values };
  if (!(await allow(`find|${await clientIp()}`, 15, 900))) return { error: "Too many tries. Wait 15 minutes and try again.", values };
  const b = await getBooking(ref);
  if (!b || b.phone !== phone) return { error: "No booking matches that reference and mobile number. Check both and try again.", values };
  await rememberBooking(b.ref);
  redirect(`/booking/${b.ref}`);
}

export async function cancelAction(_: FormState, f: FormData): Promise<FormState> {
  const ref = text(f, "ref");
  if (!(await knowsBooking(ref))) redirect("/booking");
  const b = await getBooking(ref);
  if (!b || !guestCanCancel(b)) return { error: "This booking can no longer be cancelled online. Please contact the hotel." };
  try {
    await setStatus(ref, "cancelled");
  } catch (e) {
    if (e instanceof BookingError) return { error: e.message };
    throw e;
  }
  redirect(`/booking/${ref}`);
}
