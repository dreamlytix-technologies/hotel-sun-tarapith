import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CancelForm, PrintButton } from "@/components/small_forms";
import { Mark } from "@/components/mark";
import { getBooking, guestCanCancel } from "@/lib/booking";
import { longDate, plural, rupees } from "@/lib/dates";
import { knowsBooking } from "@/lib/session";
import { one, type Query } from "@/lib/stay";
import { site } from "@/lib/site";
import type { Status } from "@/lib/models";

export const metadata: Metadata = { title: "Your booking", robots: { index: false } };

const TITLE: Record<Status, string> = {
  confirmed: "Your room is booked", checked_in: "You are checked in", checked_out: "Thank you for staying",
  cancelled: "This booking is cancelled", no_show: "This booking has ended",
};

export default async function SlipPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<Query> }) {
  const { ref } = await params;
  if (!(await knowsBooking(ref))) redirect(`/booking?ref=${encodeURIComponent(ref)}`);
  const b = await getBooking(ref);
  if (!b) redirect("/booking");
  const isNew = one((await searchParams).new) !== "";
  const off = b.status === "cancelled" || b.status === "no_show";
  const note: Record<Status, string> = {
    confirmed: isNew ? "Take a screenshot or note the reference. You will need it with your mobile number." : "Show this at the desk when you arrive.",
    checked_in: "Have a good stay.", checked_out: "Come back soon.",
    cancelled: "The room is no longer held for you.", no_show: "The room is no longer held for you.",
  };
  const message = `Hello, I booked ${b.roomName} at ${site.name}, ${b.checkIn} to ${b.checkOut}. Reference ${b.ref}.`;
  return (
    <div className="wrap !max-w-[64rem] py-10 md:py-16">
      <h1 className="display h2">{TITLE[b.status]}</h1>
      <p className="mt-2 text-[1.1rem] text-soft">{note[b.status]}</p>

      <article className="mt-8 grid overflow-hidden rounded-[14px] border-[1.5px] border-line md:grid-cols-[19rem_1fr]">
        <div className={`flex flex-col justify-between gap-8 p-6 text-white md:p-8 ${off ? "bg-soft" : "bg-brick"}`}>
          <div className="flex items-center gap-3"><Mark className="h-11 w-11" /><span className="display text-xl">{site.name}</span></div>
          <div>
            <p className="font-medium">Reference</p>
            <p className={`display text-[1.9rem] ${off ? "line-through" : ""}`}>{b.ref}</p>
          </div>
        </div>
        <dl className="grid gap-x-8 gap-y-5 p-6 sm:grid-cols-2 md:p-8 [&_dd]:text-[1.1rem] [&_dd]:font-semibold [&_dt]:text-soft">
          <div><dt>Check-in</dt><dd>{longDate(b.checkIn)}, from {site.checkIn}</dd></div>
          <div><dt>Check-out</dt><dd>{longDate(b.checkOut)}, by {site.checkOut}</dd></div>
          <div><dt>Room</dt><dd>{b.rooms} × {b.roomName}</dd></div>
          <div><dt>Guests</dt><dd>{b.guests}</dd></div>
          <div><dt>Name</dt><dd className="break-words">{b.name}</dd></div>
          <div><dt>Mobile</dt><dd>{b.phone}</dd></div>
          {b.note && <div className="sm:col-span-2"><dt>Your note</dt><dd className="break-words">{b.note}</dd></div>}
          <div className="border-t-[1.5px] border-line pt-5 sm:col-span-2">
            <dt>{off ? "Nothing to pay" : `To pay at the hotel for ${plural(b.nights, "night")}`}</dt>
            <dd className="display !text-[2rem]">{rupees(off ? 0 : b.total)}</dd>
          </div>
        </dl>
      </article>

      <div className="no-print mt-7 flex flex-wrap gap-3">
        {b.status === "confirmed" && <PrintButton />}
        {b.status === "confirmed" && site.whatsapp && <a className="btn btn-line" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`}>Message the hotel</a>}
        {guestCanCancel(b) && <CancelForm bookingRef={b.ref} />}
        {off && <Link className="btn btn-brick" href="/book">Book again</Link>}
      </div>
      {b.status === "confirmed" && <p className="mt-6 max-w-[40rem]">Bring a government photo ID for every adult. <Link className="link" href="/tarapith">See how to reach Tarapith</Link>.</p>}
    </div>
  );
}
