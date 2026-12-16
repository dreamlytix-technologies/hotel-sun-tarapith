import { bookedCounts, listBookings, listRooms } from "@/lib/booking";
import { addDays, istDate, longDate, shortDate } from "@/lib/dates";
import { newMoonDates } from "@/lib/sky";
import { requireAdmin } from "@/lib/session";
import type { Booking } from "@/lib/models";
import { BookingRow } from "../booking_row";

function List({ title, items, none }: { title: string; items: Booking[]; none: string }) {
  return (
    <section className="mt-10">
      <h2 className="display h3">{title}{items.length > 0 && ` (${items.length})`}</h2>
      {items.length ? <ul className="mt-4">{items.map((b) => <BookingRow key={b.ref} b={b} />)}</ul> : <p className="mt-2 text-soft">{none}</p>}
    </section>
  );
}

export default async function Today() {
  await requireAdmin();
  const today = istDate(), dates = Array.from({ length: 14 }, (_, i) => addDays(today, i));
  const [rooms, current] = await Promise.all([listRooms(true), listBookings({})]);
  const booked = await bookedCounts(rooms.map((r) => r.slug), dates);
  const moons = new Set(newMoonDates(today, 14));
  const arriving = current.filter((b) => b.status === "confirmed" && b.checkIn <= today && b.checkOut > today);
  const leaving = current.filter((b) => b.status === "checked_in" && b.checkOut <= today);
  const inHouse = current.filter((b) => b.status === "checked_in" && b.checkOut > today);
  return (
    <>
      <h1 className="display h2">{longDate(today)}</h1>
      <List title="Arriving" items={arriving} none="Nobody is due today." />
      <List title="Leaving" items={leaving} none="Nobody is due to check out." />
      <List title="Staying" items={inHouse} none="Nobody is staying over tonight." />
      <section className="mt-12">
        <h2 className="display h3">Rooms free, next 14 nights</h2>
        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Rooms free for each night">
          <table className="w-full min-w-[62rem] border-collapse text-center tabular-nums">
            <thead>
              <tr>
                <th className="sticky left-0 bg-paper py-2 pr-4 text-left">Room</th>
                {dates.map((d) => <th key={d} className="px-1 py-2 text-[0.88rem] font-semibold leading-tight">{shortDate(d).split(", ").map((x) => <span key={x} className="block">{x}</span>)}{moons.has(d) && <span className="block text-brick">New moon</span>}</th>)}
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.slug} className="border-t border-line">
                  <th className="sticky left-0 bg-paper py-2 pr-4 text-left font-semibold">{r.name}{!r.active && " (off sale)"}</th>
                  {dates.map((d) => {
                    const free = Math.max(0, r.total - (booked.get(`${r.slug}|${d}`) ?? 0));
                    return <td key={d} className="p-0.5"><span className={`block rounded-md py-2 font-semibold ${free === 0 ? "bg-brick text-white" : free < r.total ? "bg-[#fff0bf]" : "bg-mist"}`}>{free === 0 ? "Full" : free}</span></td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
