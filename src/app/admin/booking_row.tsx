import { NEXT } from "@/lib/booking";
import { istDate, plural, rupees, shortDate } from "@/lib/dates";
import type { Booking, Status } from "@/lib/models";
import { StatusButtons } from "./forms";

const LABEL: Record<Status, string> = { confirmed: "Confirmed", checked_in: "In house", checked_out: "Left", cancelled: "Cancelled", no_show: "Did not come" };
const TONE: Record<Status, string> = {
  confirmed: "bg-[#fff0bf]", checked_in: "bg-[#d3ecdf]", checked_out: "bg-mist", cancelled: "bg-[#f8dfdc]", no_show: "bg-[#f8dfdc]",
};

export function BookingRow({ b }: { b: Booking }) {
  return (
    <li className="grid gap-x-8 gap-y-2 border-t-[1.5px] border-line py-4 md:grid-cols-[1.2fr_1.4fr_1.5fr] md:items-center">
      <div className="min-w-0">
        <p className="break-words text-[1.1rem] font-bold">{b.name}</p>
        <p><a className="link" href={`tel:+91${b.phone}`}>{b.phone}</a> <a className="link ml-3" href={`https://wa.me/91${b.phone}`}>WhatsApp</a></p>
        <p className="text-soft">{b.ref}, {b.source === "desk" ? "added at desk" : "booked online"}</p>
      </div>
      <div className="min-w-0">
        <p className="font-semibold">{shortDate(b.checkIn)} to {shortDate(b.checkOut)}</p>
        <p>{b.rooms} × {b.roomName}, {plural(b.guests, "guest")}, {rupees(b.total)}</p>
        {(b.arrival || b.note) && <p className="break-words text-soft">{[b.arrival, b.note].filter(Boolean).join(". ")}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-3 md:justify-end">
        <span className={`rounded-md px-2.5 py-1 text-[0.95rem] font-semibold ${TONE[b.status]}`}>{LABEL[b.status]}</span>
        <StatusButtons key={b.status} bookingRef={b.ref} next={NEXT[b.status].filter((t) => t === "cancelled" || t === "checked_out" || b.checkIn <= istDate())} />
      </div>
    </li>
  );
}
