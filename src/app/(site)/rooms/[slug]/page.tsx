import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BedPlan, bedText } from "@/components/bed_plan";
import { RoomPhotos } from "@/components/room_photos";
import { StayPicker } from "@/components/stay_picker";
import { getRoom, listRooms } from "@/lib/booking";
import { istDate, rupees } from "@/lib/dates";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await getRoom((await params).slug);
  return r ? { title: r.name, description: `${r.summary} ${rupees(r.rate)} a night at ${site.name}, ${site.town}.` } : {};
}

export default async function RoomPage({ params }: Props) {
  const r = await getRoom((await params).slug);
  if (!r) notFound();
  const others = (await listRooms()).filter((o) => o.slug !== r.slug);
  return (
    <div className="wrap py-10 md:py-16">
      <nav aria-label="Breadcrumb" className="mb-6 text-[0.95rem] text-soft">
        <Link href="/#rooms" className="font-semibold text-brick hover:underline">← All rooms</Link>
      </nav>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        {r.photos.length ? (
          <RoomPhotos name={r.name} photos={r.photos} />
        ) : (
          <div className="flex items-center justify-center rounded-2xl bg-mist px-5 py-8 shadow-sm ring-1 ring-ink/5 md:min-h-[27rem]">
            <BedPlan beds={r.beds} cloth={r.cloth} id={r.slug} className="max-h-[21rem] w-full" />
          </div>
        )}
        <div>
          <h1 className="display h2">{r.name}</h1>
          <p className="mt-3 text-[1.15rem] text-soft">{r.summary}</p>
          <div className="mt-5 inline-flex items-baseline gap-2.5 rounded-2xl border border-line bg-mist/60 px-5 py-3.5">
            <span className="display text-[2.4rem] text-ink">{rupees(r.rate)}</span>
            <span className="text-soft">per night for the room</span>
          </div>
          <h2 className="mt-7 text-[0.9rem] font-bold uppercase tracking-wider text-brick">In the room</h2>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {[`Sleeps ${r.sleeps}`, bedText(r.beds), ...r.features].map((f) => (
              <li key={f} className="flex items-center gap-2.5 rounded-xl border border-line/70 bg-paper px-3.5 py-2.5 text-[0.98rem]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-leaf" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center gap-5 rounded-2xl border border-line/70 bg-mist/40 p-4">
            <BedPlan beds={r.beds} cloth={r.cloth} id={`${r.slug}-small`} className="h-24 w-auto max-w-[55%] shrink-0" />
            <p className="text-[0.95rem] text-soft">Check-in from <strong className="text-ink">{site.checkIn}</strong>, check-out by <strong className="text-ink">{site.checkOut}</strong>. Free to cancel online until the day before.</p>
          </div>
        </div>
      </div>
      <div className="mt-10 rounded-3xl bg-river p-2.5 shadow-lg md:p-3.5"><StayPicker today={istDate()} guests={r.sleeps} room={r.slug} /></div>
      <h2 className="display h3 mt-16">Other rooms</h2>
      <ul className="mt-5 grid gap-6 sm:grid-cols-3">
        {others.map((o) => (
          <li key={o.slug}>
            <Link href={`/rooms/${o.slug}`} className="card card-hover group block overflow-hidden p-3">
              {o.photos[0] && (
                <div className="overflow-hidden rounded-xl bg-mist">
                  <Image src={o.photos[0]} alt="" width={1400} height={1050} sizes="(min-width: 640px) 30vw, 100vw" className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                </div>
              )}
              <div className="px-1 pt-3 pb-1">
                <span className="block text-[1.15rem] font-bold group-hover:text-brick">{o.name}</span>
                <span className="mt-0.5 block text-[0.95rem] text-soft">Sleeps {o.sleeps} · <strong className="text-ink">{rupees(o.rate)}</strong> / night</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
