"use client";

import { useActionState, useState } from "react";
import { cancelAction, findAction, type FormState } from "@/app/(site)/actions";

export function FindForm({ given }: { given?: string }) {
  const [s, action, pending] = useActionState<FormState, FormData>(findAction, {});
  return (
    <form action={action} className="max-w-md space-y-5">
      {s.error && <p role="alert" className="rounded-ctl border-l-[6px] border-brick bg-[#fbe9e7] px-4 py-3 font-semibold">{s.error}</p>}
      <div><label className="label" htmlFor="ref">Booking reference</label><input id="ref" name="ref" required maxLength={20} autoComplete="off" autoCapitalize="characters" defaultValue={s.values?.ref ?? given} className="field uppercase" /></div>
      <div><label className="label" htmlFor="phone">Mobile number you booked with</label><input id="phone" name="phone" type="tel" required maxLength={20} autoComplete="tel-national" defaultValue={s.values?.phone} className="field" /></div>
      <button className="btn btn-brick" disabled={pending}>{pending ? "Looking…" : "Find my booking"}</button>
    </form>
  );
}

export function CancelForm({ bookingRef }: { bookingRef: string }) {
  const [s, action, pending] = useActionState<FormState, FormData>(cancelAction, {});
  const [ask, setAsk] = useState(false);
  if (!ask) return <button type="button" className="btn btn-line" onClick={() => setAsk(true)}>Cancel booking</button>;
  return (
    <form action={action} className="w-full">
      <input type="hidden" name="ref" value={bookingRef} />
      <p className="font-semibold" role="alert">{s.error ?? "Cancel this booking? The room goes back on sale and this cannot be undone."}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button className="btn btn-brick" disabled={pending}>{pending ? "Cancelling…" : "Yes, cancel it"}</button>
        <button type="button" className="btn btn-line" onClick={() => setAsk(false)}>Keep it</button>
      </div>
    </form>
  );
}

export function PrintButton() {
  return <button type="button" className="btn btn-line" onClick={() => window.print()}>Print or save as PDF</button>;
}
