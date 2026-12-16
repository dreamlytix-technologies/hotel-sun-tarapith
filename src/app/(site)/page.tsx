import Image from "next/image";
import Link from "next/link";
import { BedPlan, bedText } from "@/components/bed_plan";
import { Cornice } from "@/components/cornice";
import { Compass } from "@/components/compass";
import { Photo } from "@/components/photo";
import { SkyHero } from "@/components/sky/sky_hero";
import { StayPicker } from "@/components/stay_picker";
import { listRooms } from "@/lib/booking";
import { addDays, istDate, longDate, rupees } from "@/lib/dates";
import { newMoonDates, sunTimes } from "@/lib/sky";
import { site } from "@/lib/site";
import { FACILITIES, MEALS, QUESTIONS_EXTRA } from "@/lib/hotel_info";

export const dynamic = "force-dynamic";

const QUESTIONS = [
  ["Do I pay online?", "No. You book online and pay at the hotel when you arrive. You see the price for your whole stay before you book."],
  ["Is my room certain once I book?", "Yes. The room is taken off sale for your dates the moment you confirm, and you get a reference starting with HS. Keep it, or take a screenshot."],
  ["Can I cancel?", "Yes, on this site, until the day before you arrive. Open My booking and enter your reference and mobile number."],
  ["What should I bring?", "A government photo ID for every adult."],
  ["What time can I check in?", `Check-in is from ${site.checkIn} and check-out is by ${site.checkOut}. If your train arrives early, write it in the note when you book.`],
] as const;

export default async function Home() {
  const today = istDate();
  const { rise, set } = sunTimes(today);
  const rooms = await listRooms().catch((e) => { console.error("[home]", e); return null; });
  const moons = newMoonDates(addDays(today, 1), site.bookAheadDays - 2).slice(0, 5);

  return (
    <>
      <SkyHero today={today} rise={rise} set={set} panel={<StayPicker today={today} />}>
        <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-night/50 px-3.5 py-1 text-[0.88rem] font-semibold text-white/95 backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-sun shadow-[0_0_8px_#f3bd25]" aria-hidden />
          Tarapith, Birbhum · Walk to Tara Ma Temple
        </p>
        <h1 className="display h1 mt-3 max-w-[11ch] [text-shadow:0_2px_24px_rgb(4_12_34/.4)]">Be here when the temple opens.</h1>
        <p className="mt-3 max-w-[26rem] text-[1.1rem] font-medium leading-snug text-white/95 [text-shadow:0_1px_12px_rgb(4_12_34/.65)]">
          Hotel Sun has rooms in Tarapith for pilgrims and families. Book online, pay when you arrive.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2 text-[0.85rem] font-semibold text-white/95">
          {["Pay at the hotel", "Free cancellation", "Early darshan friendly"].map((item) => (
            <li key={item} className="rounded-full border border-white/20 bg-night/45 px-3 py-1 backdrop-blur-sm">
              {item}
            </li>
          ))}
        </ul>
      </SkyHero>

      <section id="rooms" className="wrap py-16 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[0.88rem] font-bold uppercase tracking-wider text-brick">Stay with us</p>
            <h2 className="display h2 mt-1">Rooms and rates</h2>
          </div>
          <p className="max-w-[32rem] text-soft">Rates are for one room for one night. The small drawings show the beds in each room, all to one scale.</p>
        </div>
        {!rooms && <p className="mt-8 font-semibold">Rates could not be loaded just now. Please reload the page in a minute.</p>}
        <ul className="mt-8 grid gap-6">
          {rooms?.map((r) => (
            <li key={r.slug} className="card card-hover group grid gap-x-8 gap-y-5 p-4 sm:p-5 md:grid-cols-[19rem_1fr] lg:grid-cols-[22rem_1fr_auto] lg:items-center">
              <Link href={`/rooms/${r.slug}`} tabIndex={-1} aria-hidden className="overflow-hidden rounded-xl bg-mist">
                {r.photos[0] && <Image src={r.photos[0]} alt="" width={1400} height={1050} sizes="(min-width: 768px) 22rem, 100vw" className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />}
              </Link>
              <div>
                <h3 className="display h3"><Link href={`/rooms/${r.slug}`} className="transition-colors hover:text-brick">{r.name}</Link></h3>
                <p className="mt-2 max-w-[32rem] text-soft">{r.summary}</p>
                <div className="mt-4 inline-flex items-center gap-4 rounded-xl bg-mist/75 px-3.5 py-2.5">
                  <BedPlan beds={r.beds} cloth={r.cloth} id={r.slug} className="h-[4.75rem] w-auto shrink-0" />
                  <p className="font-semibold">Sleeps {r.sleeps}<span className="block text-[0.95rem] font-normal text-soft">{bedText(r.beds)}</span></p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-6 border-t border-line/70 pt-4 md:col-start-2 lg:col-start-auto lg:flex-col lg:items-end lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0 lg:text-right">
                <p><span className="display text-[2rem] text-ink">{rupees(r.rate)}</span> <span className="block text-[0.95rem] text-soft">per night</span></p>
                <Link href={`/rooms/${r.slug}`} className="btn btn-brick" aria-label={`See the ${r.name}`}>See room →</Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-mist">
        <div className="wrap py-16 md:py-24">
          <p className="text-[0.88rem] font-bold uppercase tracking-wider text-brick">Comfort &amp; care</p>
          <h2 className="display h2 mt-1 max-w-[18ch]">Made for people who came to pray</h2>
          <div className="mt-9 grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-14">
            <div className="grid grid-cols-2 content-start gap-3.5">
              <Image src="/photos/sample/welcome.jpg" alt="Sample photo: a made bed with folded towels" width={1400} height={1050} sizes="(min-width: 1024px) 38vw, 100vw" className="col-span-2 aspect-[4/3] w-full rounded-2xl object-cover shadow-md ring-1 ring-ink/5" />
              <Image src="/photos/sample/corridor.jpg" alt="Sample photo: a lit hotel corridor" width={1400} height={1050} sizes="(min-width: 1024px) 19vw, 50vw" className="aspect-square w-full rounded-2xl object-cover shadow-md ring-1 ring-ink/5" />
              <Image src="/photos/sample/bathroom_2.jpg" alt="Sample photo: a clean wash basin" width={1400} height={1050} sizes="(min-width: 1024px) 19vw, 50vw" className="aspect-square w-full rounded-2xl object-cover shadow-md ring-1 ring-ink/5" />
            </div>
            <dl className="grid content-start gap-4 sm:grid-cols-2">
              {FACILITIES.map(([what, text]) => (
                <div key={what} className="rounded-2xl border border-line/80 bg-paper p-5 shadow-sm transition-shadow hover:shadow-md">
                  <dt className="flex items-center gap-2 text-[1.1rem] font-bold">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-brick" aria-hidden />
                    {what}
                  </dt>
                  <dd className="mt-1.5 text-[0.98rem] text-soft">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="wrap grid gap-10 py-16 md:grid-cols-[1.15fr_1fr] md:items-center md:gap-16 md:py-24">
        <div>
          <p className="text-[0.88rem] font-bold uppercase tracking-wider text-brick">Dining room</p>
          <h2 className="display h2 mt-1">Home-style food</h2>
          <p className="mt-3 max-w-[34rem] text-[1.1rem] text-soft">Simple Bengali meals in the dining room or brought to your room. Packed breakfast is ready early for guests going to the first darshan.</p>
          <dl className="mt-7 space-y-3">
            {MEALS.map(([meal, time, food]) => (
              <div key={meal} className="grid gap-x-5 gap-y-1.5 rounded-2xl border border-line/80 bg-mist/40 p-4 sm:grid-cols-[12rem_1fr] sm:items-center">
                <dt className="font-bold">
                  {meal}
                  <span className="mt-1 inline-block rounded-full bg-brick/10 px-2.5 py-0.5 text-[0.82rem] font-semibold text-brick">{time}</span>
                </dt>
                <dd className="text-soft">{food}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="grid grid-cols-2 gap-3.5">
          <Image src="/photos/sample/meal.jpg" alt="Sample photo: a brass plate of rice, dal, vegetables, papad and chutney" width={1400} height={1050} sizes="(min-width: 768px) 45vw, 100vw" className="col-span-2 aspect-[4/3] w-full rounded-2xl object-cover shadow-md ring-1 ring-ink/5" />
          <Image src="/photos/sample/meal_2.jpg" alt="Sample photo: a Bengali thali seen from above" width={1400} height={1050} sizes="(min-width: 768px) 22vw, 50vw" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-md ring-1 ring-ink/5" />
          <Image src="/photos/sample/tea.jpg" alt="Sample photo: a cup of milk tea" width={1400} height={1050} sizes="(min-width: 768px) 22vw, 50vw" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-md ring-1 ring-ink/5" />
        </div>
      </section>

      <section className="relative overflow-hidden bg-night text-white">
        <div aria-hidden className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-sun/10 blur-3xl" />
        <div className="wrap relative grid gap-10 py-16 md:grid-cols-[1.1fr_1fr] md:items-center md:gap-16 md:py-24">
          <div>
            <p className="text-[0.88rem] font-bold uppercase tracking-wider text-sun">Lunar calendar</p>
            <h2 className="display h2 mt-1">Coming for <span lang="bn" className="whitespace-nowrap font-bangla text-sun">অমাবস্যা</span>?</h2>
            <p className="mt-4 max-w-[34rem] text-[1.1rem] text-white/85">
              Amavasya, the new moon, is a special night for Tara Ma, and the town fills up. These are the next new moons. Book early if you want to be here for one.
            </p>
            <ul className="mt-7 space-y-2.5">
              {moons.map((d) => (
                <li key={d} className="flex items-center gap-4 rounded-xl border border-white/15 bg-white/5 px-4 py-3 transition-colors hover:bg-white/10">
                  <span aria-hidden className="h-6 w-6 shrink-0 rounded-full bg-black shadow-[-2px_0_0_0_#f3bd25,0_0_14px_rgb(243_189_37/.45)]" />
                  <span className="text-[1.05rem] font-semibold">{longDate(d)}</span>
                  <Link className="ml-auto whitespace-nowrap rounded-full bg-sun/15 px-3.5 py-1.5 text-[0.9rem] font-semibold text-sun transition-colors hover:bg-sun hover:text-ink" href={`/book?in=${d}&out=${addDays(d, 1)}&guests=2`} aria-label={`See rooms for ${longDate(d)}`}>See rooms →</Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[0.92rem] text-white/70">Dates are worked out from the moon&apos;s position. The Amavasya tithi can begin the evening before, so check your panjika.</p>
          </div>
          <Photo name="night" sizes="(min-width: 768px) 45vw, 100vw" className="aspect-[4/3] rounded-2xl shadow-2xl ring-1 ring-white/15 md:aspect-[4/5] md:object-[78%_50%]" />
        </div>
      </section>

      <Cornice from="#0a1833" />
      <section className="bg-brick text-white [--map-bg:#9c1f23]">
        <div className="wrap grid gap-10 pt-10 pb-16 md:grid-cols-2 md:items-center md:gap-14 md:pb-24">
          <div>
            <p className="text-[0.88rem] font-bold uppercase tracking-wider text-sun">The town</p>
            <h2 className="display h2 mt-1">A temple town on the Dwarka river</h2>
            <p className="mt-4 max-w-[34rem] text-[1.1rem] text-white/90">
              People come to Tarapith for Tara Ma, and for the memory of Bamakhepa, the saint who worshipped here.
              A second day is enough for Birchandrapur, Nalhati or Santiniketan.
            </p>
            <Link href="/tarapith" className="btn btn-sun mt-7">Plan your visit →</Link>
          </div>
          <Compass className="w-full" />
        </div>
      </section>

      <section className="wrap grid gap-8 py-16 md:grid-cols-[1fr_1.6fr] md:gap-16 md:py-24">
        <div>
          <p className="text-[0.88rem] font-bold uppercase tracking-wider text-brick">Questions</p>
          <h2 className="display h2 mt-1">Before you book</h2>
          <p className="mt-3 max-w-[20rem] text-soft">Clear answers on booking, check-in, food, and reaching the hotel.</p>
        </div>
        <div>
          {[...QUESTIONS, ...QUESTIONS_EXTRA].map(([q, a]) => (
            <details key={q} className="q"><summary>{q}</summary><p className="max-w-[40rem] pb-5 text-soft">{a}</p></details>
          ))}
        </div>
      </section>
    </>
  );
}
