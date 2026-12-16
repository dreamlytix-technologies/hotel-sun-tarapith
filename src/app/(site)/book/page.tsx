import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BedPlan, bedText } from "@/components/bed_plan";
import { StayPicker } from "@/components/stay_picker";
import { availability } from "@/lib/booking";
import { nightsBetween, plural, rupees, shortDate } from "@/lib/dates";
import { one, readStay, type Query } from "@/lib/stay";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Book a room" };

export default async function BookPage({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams, s = readStay(q), wanted = one(q.room);
  const offers = s.ready ? await availability(s) : [];
  const nights = s.ready ? nightsBetween(s.checkIn, s.checkOut) : 0;
  const rows = offers
    .map((o) => ({ ...o, need: Math.ceil(s.guests / o.room.sleeps) }))
    .map((o) => ({ ...o, fits: o.left >= o.need && o.need <= site.maxRooms }))
    .sort((a, b) => Number(b.fits) - Number(a.fits) || Number(b.room.slug === wanted) - Number(a.room.slug === wanted) || a.room.order - b.room.order);

  return (
    <div className="wrap py-10 md:py-14">
      <h1 className="display h2">{s.ready ? `${shortDate(s.checkIn)} to ${shortDate(s.checkOut)}` : "When are you coming?"}</h1>
      <p className="mt-2 text-[1.1rem] text-soft">
        {s.ready ? `${plural(nights, "night")} for ${plural(s.guests, "guest")}` : "Choose your dates to see which rooms are free and what your stay will cost."}
      </p>
      <div className="mt-6 rounded-3xl bg-river p-2.5 shadow-lg md:p-3.5">
        <StayPicker key={`${s.checkIn}${s.checkOut}${s.guests}`} today={s.today} checkIn={s.problem ? "" : s.checkIn} checkOut={s.problem ? "" : s.checkOut} guests={s.guests} room={wanted || undefined} />
      </div>
      {s.problem && <p role="alert" className="mt-5 font-semibold text-brick">{s.problem}</p>}

      {s.ready && (
        <>
          {!rows.some((r) => r.fits) && (
            <p className="mt-8 max-w-[40rem] rounded-2xl border border-brick/30 bg-brick/5 p-5 text-[1.1rem] font-semibold text-brick">
              No single room type has space for {plural(s.guests, "guest")} on these dates. Try other dates, or book two room types separately.
            </p>
          )}
          <ul className="mt-8 grid gap-5">
            {rows.map(({ room, left, need, fits }) => (
              <li key={room.slug} className={`card grid gap-x-8 gap-y-4 p-4 sm:grid-cols-[13rem_1fr] sm:p-5 lg:grid-cols-[17rem_1fr_auto] lg:items-center ${fits ? "card-hover" : "opacity-75"}`}>
                {room.photos[0]
                  ? <Image src={room.photos[0]} alt={`${room.name}`} width={1400} height={1050} sizes="(min-width: 640px) 17rem, 100vw" className={`aspect-[4/3] w-full rounded-xl object-cover ${fits ? "" : "opacity-60 grayscale"}`} />
                  : <BedPlan beds={room.beds} cloth={room.cloth} id={room.slug} className="h-28 w-fit max-w-full lg:h-32" />}
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="display h3">{room.name}</h2>
                    {fits && left <= 3 && (
                      <span className="rounded-full bg-brick/10 px-2.5 py-0.5 text-[0.82rem] font-bold text-brick">
                        {left === 1 ? "Last one" : `${left} left`}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-semibold">Sleeps {room.sleeps}, {bedText(room.beds)}</p>
                  <p className="mt-1 text-[0.95rem] text-soft">{room.features.join(" · ")}</p>
                </div>
                {fits ? (
                  <div className="flex items-center justify-between gap-6 border-t border-line/70 pt-4 sm:col-start-2 lg:col-start-auto lg:flex-col lg:items-end lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0 lg:text-right">
                    <p>
                      <span className="display text-[1.95rem] text-ink">{rupees(room.rate * need * nights)}</span>
                      <span className="block text-[0.92rem] text-soft">{plural(need, "room")}, {plural(nights, "night")}</span>
                    </p>
                    <Link className="btn btn-brick" href={`/book/${room.slug}?in=${s.checkIn}&out=${s.checkOut}&guests=${s.guests}&rooms=${need}`} aria-label={`Choose the ${room.name}`}>Choose →</Link>
                  </div>
                ) : (
                  <p className="rounded-xl bg-mist px-3.5 py-2 text-[0.95rem] font-semibold text-soft sm:col-start-2 lg:col-start-auto">{left === 0 ? "Full on these dates" : `Only ${left} left, you need ${need}`}</p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
