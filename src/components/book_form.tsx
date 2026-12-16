"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { bookAction, type FormState } from "@/app/(site)/actions";

const ARRIVE = ["Not sure yet", "Before noon", "12 noon to 4 pm", "4 pm to 8 pm", "After 8 pm"];

export function BookForm({ hidden, back }: { hidden: Record<string, string | number>; back: string }) {
  const [s, action, pending] = useActionState<FormState, FormData>(bookAction, {});
  const alert = useRef<HTMLDivElement>(null);
  useEffect(() => { if (s.error) alert.current?.focus(); }, [s]);
  const field = (name: string) => ({
    id: name, name, className: "field", defaultValue: s.values?.[name],
    "aria-invalid": s.field === name || undefined, "aria-describedby": s.field === name ? "form-error" : undefined,
  });
  return (
    <form action={action} className="space-y-3.5">
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {s.error && (
        <div ref={alert} tabIndex={-1} role="alert" id="form-error" className="rounded-ctl border-l-[6px] border-brick bg-[#fbe9e7] px-4 py-3 font-semibold">
          {s.error} {s.field === "soldout" && <Link className="link" href={back}>See what is still free</Link>}
        </div>
      )}
      <div><label className="label" htmlFor="name">Full name of the main guest</label><input {...field("name")} required minLength={2} maxLength={80} autoComplete="name" /></div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div><label className="label" htmlFor="phone">Mobile number</label><input {...field("phone")} required type="tel" inputMode="tel" maxLength={20} autoComplete="tel-national" /></div>
        <div><label className="label" htmlFor="email">Email (optional)</label><input {...field("email")} type="email" maxLength={120} autoComplete="email" /></div>
      </div>
      <div>
        <label className="label" htmlFor="arrival">When will you arrive?</label>
        <select {...field("arrival")} key={s.values?.arrival}>{ARRIVE.map((a) => <option key={a} value={a === ARRIVE[0] ? "" : a}>{a}</option>)}</select>
      </div>
      <div><label className="label" htmlFor="note">Anything the hotel should know? (optional)</label><textarea {...field("note")} rows={2} maxLength={500} className="field min-h-[3.25rem] resize-y" /></div>
      <div className="hidden" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button className="btn btn-brick w-full text-[1.1rem] sm:w-auto" disabled={pending}>{pending ? "Booking…" : "Confirm booking"}</button>
    </form>
  );
}
