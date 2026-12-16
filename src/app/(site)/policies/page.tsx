import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Booking rules and privacy" };

const H = ({ children }: { children: React.ReactNode }) => <h2 className="display h3 mt-10 mb-3">{children}</h2>;

export default function Policies() {
  return (
    <div className="wrap py-10 md:py-16">
      <div className="max-w-[42rem] [&_li]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
        <h1 className="display h2">Booking rules and privacy</h1>
        <H>Booking</H>
        <ul>
          <li>Your booking is confirmed as soon as you see your reference. No payment is taken on this site.</li>
          <li>You pay the hotel when you arrive.</li>
          <li>You can book up to {site.maxRooms} rooms for up to {site.maxNights} nights. For more, contact the hotel.</li>
          <li>One mobile number can hold three upcoming bookings at a time.</li>
        </ul>
        <H>Arriving and leaving</H>
        <ul>
          <li>Check-in is from {site.checkIn}. Check-out is by {site.checkOut}.</li>
          <li>Every adult needs a government photo ID.</li>
        </ul>
        <H>Cancelling</H>
        <ul>
          <li>You can cancel free of charge on this site until the day before you arrive.</li>
          <li>On the day of arrival, contact the hotel. If you do not come, the room may be given to someone else.</li>
        </ul>
        <H>Your details</H>
        <ul>
          <li>The hotel keeps your name, mobile number, email if you give it, and your stay, to manage your booking.</li>
          <li>They are not sold, and they are not used for advertising.</li>
          <li>One cookie remembers the bookings you made on this device so you can open them again. There are no tracking cookies.</li>
          <li>To have your details corrected or removed, ask the hotel and give your booking reference.</li>
        </ul>
      </div>
    </div>
  );
}
