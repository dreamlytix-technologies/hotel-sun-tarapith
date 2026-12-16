import Link from "next/link";
import { site } from "@/lib/site";
import { Mark } from "./mark";
import { EmailText, PhoneText } from "./reach";

export function Footer() {
  return (
    <footer className="border-t-4 border-sun bg-night text-white">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Mark className="h-12 w-12" />
          <p className="display h3 mt-4">{site.name}, {site.town}</p>
          <p className="mt-2 max-w-xs text-white/80">{site.address}</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[0.88rem] text-white/90">
            <span className="h-2 w-2 rounded-full bg-sun" aria-hidden />
            Pay at the hotel when you arrive
          </p>
        </div>
        <div>
          <h2 className="text-[0.9rem] font-bold uppercase tracking-wider text-sun">Reach the hotel</h2>
          <ul className="mt-3.5 space-y-2.5 text-white/90">
            {site.phone && <li><PhoneText /></li>}
            {site.whatsapp && <li><a className="link hover:text-sun" href={`https://wa.me/${site.whatsapp}`}>WhatsApp</a></li>}
            {site.email && <li><EmailText /></li>}
            {site.mapUrl && <li><a className="link hover:text-sun" href={site.mapUrl}>Temple on Google Maps</a></li>}
            <li className="text-white/75">Check-in {site.checkIn}, check-out {site.checkOut}</li>
          </ul>
        </div>
        <div>
          <h2 className="text-[0.9rem] font-bold uppercase tracking-wider text-sun">On this site</h2>
          <ul className="mt-3.5 space-y-2.5 text-white/90">
            <li><Link className="link hover:text-sun" href="/book">Book a room</Link></li>
            <li><Link className="link hover:text-sun" href="/booking">Find or cancel my booking</Link></li>
            <li><Link className="link hover:text-sun" href="/tarapith">Visiting Tarapith</Link></li>
            <li><Link className="link hover:text-sun" href="/contact">Contact</Link></li>
            <li><Link className="link hover:text-sun" href="/policies">Booking rules and privacy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-wrap items-center justify-between gap-2 py-4 text-[0.88rem] text-white/60">
          <span>{site.name} · {site.town}, Birbhum</span>
          <span>Rooms for pilgrims and families near Tara Ma Temple</span>
        </div>
      </div>
    </footer>
  );
}
