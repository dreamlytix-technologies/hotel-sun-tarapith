import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BookForm } from "@/components/book_form";
import { availability } from "@/lib/booking";
import { addDays, longDate, nightsBetween, plural, rupees } from "@/lib/dates";
import { clock, sunTimes } from "@/lib/sky";
import { one, readStay, whole, type Query } from "@/lib/stay";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Your details" };

const STEP = "flex h-11 w-11 items-center justify-center rounded-ctl border border-white/50 text-xl";

export default async function DetailsPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Query> }) {
  const { slug } = await params, q = await searchParams, s = readStay(q);
  if (!s.ready) redirect("/book");
  const back = `/book?in=${s.checkIn}&out=${s.checkOut}&guests=${s.guests}`;
  const offer = (await availability(s)).find((o) => o.room.slug === slug);
  if (!offer) notFound();
  const { room, left } = offer, min = Math.ceil(s.guests / room.sleeps), max = Math.min(left, site.maxRooms);
  if (min > max) redirect(back);
  const rooms = Math.min(max, Math.max(min, whole(one(q.rooms), 1, site.maxRooms, min)));
  const nights = nightsBetween(s.checkIn, s.checkOut);
  const withRooms = (n: number) => `/book/${slug}?in=${s.checkIn}&out=${s.checkOut}&guests=${s.guests}&rooms=${n}`;

  return (
    <div className="wrap grid gap-8 py-6 md:py-9 lg:grid-cols-[1.25fr_1fr] lg:items-stretch lg:gap-14">
      <div className="order-2 flex flex-col lg:order-1">
        <h1 className="display h2">Who is staying?</h1>
        <p className="mt-1.5 mb-4 text-soft">Nothing to pay now. You pay at the hotel.</p>
        <BookForm hidden={{ room: slug, in: s.checkIn, out: s.checkOut, guests: s.guests, rooms }} back={back} />
      </div>
      <aside className="order-1 flex flex-col justify-between rounded-2xl bg-night p-5 text-white shadow-lg md:p-6 lg:order-2" aria-label="Your stay">
        <div>
          <h2 className="display h3">{room.name}</h2>
          <dl className="mt-3 [&>div]:flex [&>div]:justify-between [&>div]:gap-6 [&>div]:border-t [&>div]:border-white/25 [&>div]:py-2 [&_dd]:text-right [&_dd]:font-semibold">
            <div><dt>Check-in</dt><dd>{longDate(s.checkIn)}<br />from {site.checkIn}</dd></div>
            <div><dt>Check-out</dt><dd>{longDate(s.checkOut)}<br />by {site.checkOut}</dd></div>
            <div><dt>Guests</dt><dd>{s.guests}</dd></div>
            <div className="items-center">
              <dt>Rooms</dt>
              <dd className="flex items-center gap-1">
                {rooms > min && <Link scroll={false} replace href={withRooms(rooms - 1)} aria-label="One room fewer" className={STEP}>−</Link>}
                <span className="w-8 text-center tabular-nums">{rooms}</span>
                {rooms < max && <Link scroll={false} replace href={withRooms(rooms + 1)} aria-label="One room more" className={STEP}>+</Link>}
              </dd>
            </div>
            <div className="items-center"><dt>{rupees(room.rate)} × {plural(rooms, "room")} × {plural(nights, "night")}</dt><dd className="display text-[1.7rem]">{rupees(room.rate * rooms * nights)}</dd></div>
          </dl>
        </div>
        <div className="mt-4 border-t border-white/25 pt-3">
          <p>On your first morning the sun rises at <strong className="text-sun">{clock(sunTimes(addDays(s.checkIn, 1)).rise)}</strong>.</p>
          <Link className="link mt-2 inline-block py-1" href={back}>Change room or dates</Link>
        </div>
      </aside>
    </div>
  );
}
