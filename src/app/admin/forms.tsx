"use client";

import { useActionState, useState } from "react";
import type { Room, Status } from "@/lib/models";
import { deskBookingAction, loginAction, roomAction, statusAction, type AdminState } from "./actions";

function Message({ s }: { s: AdminState }) {
  if (s.error) return <p role="alert" className="rounded-ctl border-l-[6px] border-brick bg-[#fbe9e7] px-4 py-3 font-semibold">{s.error}</p>;
  if (s.ok) return <p role="status" className="rounded-ctl border-l-[6px] border-leaf bg-[#e3f3ec] px-4 py-3 font-semibold">{s.ok}</p>;
  return null;
}

export function LoginForm() {
  const [s, action, pending] = useActionState<AdminState, FormData>(loginAction, {});
  return (
    <form action={action} className="mt-6 space-y-5">
      <Message s={s} />
      <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="field" /></div>
      <button className="btn btn-brick w-full" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

const DO: Partial<Record<Status, string>> = { checked_in: "Check in", checked_out: "Check out", cancelled: "Cancel", no_show: "Did not come" };

export function StatusButtons({ bookingRef, next }: { bookingRef: string; next: Status[] }) {
  const [s, action, pending] = useActionState<AdminState, FormData>(statusAction, {});
  const [sure, setSure] = useState<Status | null>(null);
  if (!next.length) return null;
  const risky = (t: Status) => t === "cancelled" || t === "no_show";
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="ref" value={bookingRef} />
      {sure ? (
        <>
          <span className="font-semibold">{sure === "cancelled" ? "Cancel this booking?" : "Mark as did not come?"} The rooms go back on sale.</span>
          <button name="to" value={sure} disabled={pending} className="btn btn-brick !min-h-10 !px-3">Yes</button>
          <button type="button" onClick={() => setSure(null)} className="btn btn-line !min-h-10 !px-3">No</button>
        </>
      ) : next.map((t) => risky(t)
        ? <button key={t} type="button" onClick={() => setSure(t)} className="btn !min-h-10 !px-2 underline underline-offset-4">{DO[t]}</button>
        : <button key={t} name="to" value={t} disabled={pending} className="btn btn-brick !min-h-10 !px-4">{DO[t]}</button>)}
      {s.error && <span role="alert" className="w-full font-semibold text-brick">{s.error}</span>}
    </form>
  );
}

export function DeskForm({ rooms, today, tomorrow }: { rooms: Pick<Room, "slug" | "name" | "sleeps">[]; today: string; tomorrow: string }) {
  const [s, action, pending] = useActionState<AdminState, FormData>(deskBookingAction, {});
  const v = s.values ?? {};
  const input = (name: string, or = "") => ({ id: name, name, className: "field", defaultValue: v[name] ?? or });
  return (
    <form action={action} className="grid max-w-2xl gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2 empty:hidden"><Message s={s} /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="room">Room</label><select {...input("room")} key={v.room}>{rooms.map((r) => <option key={r.slug} value={r.slug}>{r.name} (sleeps {r.sleeps})</option>)}</select></div>
      <div><label className="label" htmlFor="in">Check-in</label><input {...input("in", today)} type="date" min={today} required /></div>
      <div><label className="label" htmlFor="out">Check-out</label><input {...input("out", tomorrow)} type="date" min={tomorrow} required /></div>
      <div><label className="label" htmlFor="rooms">Number of rooms</label><input {...input("rooms", "1")} type="number" min={1} required /></div>
      <div><label className="label" htmlFor="guests">Guests</label><input {...input("guests", "2")} type="number" min={1} required /></div>
      <div><label className="label" htmlFor="name">Guest name</label><input {...input("name")} required maxLength={80} /></div>
      <div><label className="label" htmlFor="phone">Mobile number</label><input {...input("phone")} type="tel" required maxLength={20} /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="note">Note (optional)</label><input {...input("note")} maxLength={500} /></div>
      <div className="sm:col-span-2"><button className="btn btn-brick" disabled={pending}>{pending ? "Booking…" : "Add booking"}</button></div>
    </form>
  );
}

export function RoomForm({ room }: { room: Room }) {
  const [s, action, pending] = useActionState<AdminState, FormData>(roomAction, {});
  const id = (n: string) => `${room.slug}-${n}`;
  return (
    <form action={action} className="grid gap-4 border-t-[1.5px] border-line py-7 sm:grid-cols-4" key={JSON.stringify(room)}>
      <input type="hidden" name="slug" value={room.slug} />
      <div className="sm:col-span-2"><label className="label" htmlFor={id("name")}>Room name</label><input id={id("name")} name="name" className="field" defaultValue={room.name} required maxLength={60} /></div>
      <div><label className="label" htmlFor={id("rate")}>Rate a night (₹)</label><input id={id("rate")} name="rate" type="number" min={1} className="field" defaultValue={room.rate} required /></div>
      <div><label className="label" htmlFor={id("total")}>How many rooms</label><input id={id("total")} name="total" type="number" min={0} className="field" defaultValue={room.total} required /></div>
      <div className="sm:col-span-4"><label className="label" htmlFor={id("summary")}>Description</label><input id={id("summary")} name="summary" className="field" defaultValue={room.summary} maxLength={300} /></div>
      <div className="sm:col-span-4"><label className="label" htmlFor={id("features")}>In the room, separated by commas</label><input id={id("features")} name="features" className="field" defaultValue={room.features.join(", ")} /></div>
      <label className="flex items-center gap-3 font-semibold sm:col-span-2"><input type="checkbox" name="active" defaultChecked={room.active} className="h-5 w-5 accent-[#9c1f23]" /> On sale</label>
      <div className="sm:col-span-2 sm:text-right"><button className="btn btn-brick" disabled={pending}>{pending ? "Saving…" : "Save"}</button></div>
      <div className="sm:col-span-4 empty:hidden"><Message s={s} /></div>
    </form>
  );
}
