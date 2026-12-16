import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EmailText, PhoneText } from "@/components/reach";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: `Phone, email and directions for ${site.name}, ${site.town}.` };

export default function Contact() {
  return (
    <div className="wrap grid gap-10 py-10 md:grid-cols-2 md:gap-16 md:py-16">
      <div>
        <h1 className="display h2">Talk to the hotel</h1>
        <p className="mt-3 max-w-[32rem] text-[1.1rem] text-soft">Call for groups, long stays, festival dates or anything the website does not answer. The desk is open day and night.</p>
        <dl className="mt-7 [&>div]:border-t-[1.5px] [&>div]:border-line [&>div]:py-4 [&_dd]:text-[1.2rem] [&_dd]:font-semibold [&_dt]:text-soft">
          {site.phone && <div><dt>Phone</dt><dd><PhoneText /></dd></div>}
          {site.whatsapp && <div><dt>WhatsApp</dt><dd><a className="link" href={`https://wa.me/${site.whatsapp}`}>Send a message</a></dd></div>}
          {site.email && <div><dt>Email</dt><dd><EmailText /></dd></div>}
          <div><dt>Address</dt><dd>{site.address}</dd></div>
          <div><dt>Check-in and check-out</dt><dd>From {site.checkIn}, by {site.checkOut}</dd></div>
        </dl>
        <div className="mt-4 flex flex-wrap gap-3">
          {site.mapUrl && <a className="btn btn-line" href={site.mapUrl} target="_blank" rel="noreferrer">Temple on Google Maps</a>}
          <Link className="btn btn-brick" href="/book">Book a room</Link>
        </div>
      </div>
      <div>
        <Image src="/photos/sample/welcome.jpg" alt="Sample photo: a made bed with folded towels and the word welcome" width={1400} height={1050} loading="eager" sizes="(min-width: 768px) 45vw, 100vw" className="aspect-[4/3] w-full rounded-[14px] object-cover" />
        <h2 className="display h3 mt-8">From Rampurhat Junction</h2>
        <p className="mt-2">Autos and taxis wait outside the station and run to Tarapith all day. Tell the driver Temple Road. The hotel can also send a car if you ask a day ahead.</p>
        <p className="mt-3"><Link className="link" href="/tarapith">Trains, roads and flights to Tarapith</Link></p>
      </div>
    </div>
  );
}
