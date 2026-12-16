import type { Metadata } from "next";
import Link from "next/link";
import { Compass } from "@/components/compass";
import { Photo } from "@/components/photo";
import { TWO_DAYS } from "@/lib/hotel_info";
import { PLACES } from "@/lib/places";
import { clock, fromTarapith, sunTimes } from "@/lib/sky";
import { istDate } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Visiting Tarapith",
  description: "Temple hours, how to reach Tarapith from Rampurhat and Kolkata, and places nearby.",
};
export const dynamic = "force-dynamic";

const DAY = [
  ["About 5:30 am", "The temple opens", "Sleep in Tarapith the night before and you can walk straight into the queue."],
  ["About 12 to 1:30 pm", "Closed for bhog", "The doors close while the midday offering is made."],
  ["About 6 to 7:30 pm", "Evening aarti", "Come early to find a place to stand."],
  ["About 10 pm", "The temple closes", "Hours can change on Amavasya and festival nights."],
] as const;

export default function Tarapith() {
  const { rise, set } = sunTimes(istDate());
  return (
    <>
      <div className="wrap grid gap-10 py-10 md:grid-cols-[1fr_1.15fr] md:items-center md:gap-16 md:py-16">
        <div>
          <h1 className="display h2">Visiting Tarapith</h1>
          <p className="mt-5 max-w-[32rem] text-[1.15rem]">
            Tarapith is a small town on the Dwarka river in Birbhum, built around the temple of Tara Ma. The saint Bamakhepa
            worshipped here and lived in the cremation ground beside it. His ashram stands close to the temple.
          </p>
          <p className="mt-4 font-semibold">Today the sun rises at {clock(rise)} and sets at {clock(set)}.</p>
        </div>
        <Photo name="day" eager sizes="(min-width: 768px) 52vw, 100vw" className="aspect-[4/3] rounded-[14px]" />
      </div>

      <section className="bg-mist">
        <div className="wrap py-14 md:py-20">
          <h2 className="display h2">The temple&apos;s day</h2>
          <ol className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {DAY.map(([time, what, text]) => (
              <li key={what} className="border-t-[5px] border-brick pt-4">
                <p className="font-semibold text-brick">{time}</p>
                <h3 className="display h3 mt-1">{what}</h3>
                <p className="mt-2 text-soft">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-[44rem]">Published hours differ from one source to another. Treat these as a guide, and ask in Tarapith the evening before.</p>
        </div>
      </section>

      <section className="bg-brick text-white [--map-bg:#9c1f23]">
        <div className="wrap grid gap-10 py-14 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14 md:py-20">
          <Compass className="w-full" />
          <div>
            <h2 className="display h2">What is nearby</h2>
            <ul className="mt-6">
              {PLACES.map((p) => (
                <li key={p.name} className="flex gap-5 border-t border-white/35 py-3">
                  <span className="w-14 shrink-0 font-bold tabular-nums">{Math.round(fromTarapith(p.lat, p.lon).km)} km</span>
                  <p><strong>{p.name}.</strong> {p.note}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[0.95rem]">Distances are in a straight line. The road is longer.</p>
          </div>
        </div>
      </section>

      <section className="wrap pt-14 md:pt-20">
        <h2 className="display h2">Two days in Tarapith</h2>
        <ol className="mt-7">
          {TWO_DAYS.map(([when, what, text]) => (
            <li key={when} className="grid gap-x-10 gap-y-1 border-t-[1.5px] border-line py-5 md:grid-cols-[14rem_17rem_1fr]">
              <p className="font-semibold text-brick">{when}</p><h3 className="text-[1.15rem] font-bold">{what}</h3><p className="text-soft">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap grid gap-10 py-14 md:grid-cols-[1.15fr_1fr] md:items-center md:gap-16 md:py-20">
        <div>
          <h2 className="display h2">Getting here</h2>
          <dl className="mt-6 space-y-5">
            <div><dt className="text-[1.15rem] font-bold">By train</dt><dd>Get down at Rampurhat Junction, on the line from Howrah and Sealdah towards Malda. Autos, taxis and buses cover the last stretch to the temple. Tarapith Road is the other station nearby.</dd></div>
            <div><dt className="text-[1.15rem] font-bold">By road</dt><dd>Kolkata is a little over 200 km away.</dd></div>
            <div><dt className="text-[1.15rem] font-bold">By air</dt><dd>The airport at Durgapur (Andal) is about 100 km away, and Kolkata airport a little over 200 km.</dd></div>
          </dl>
          <Link href="/book" className="btn btn-brick mt-8">Book a room</Link>
        </div>
        <Photo name="hall" sizes="(min-width: 768px) 45vw, 100vw" className="aspect-[4/3] rounded-[14px]" />
      </section>
    </>
  );
}
