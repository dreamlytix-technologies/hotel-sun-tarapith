import Link from "next/link";
import { listBookings } from "@/lib/booking";
import { requireAdmin } from "@/lib/session";
import { one, type Query } from "@/lib/stay";
import { BookingRow } from "../../booking_row";

const VIEWS = [["", "Current and upcoming"], ["past", "Past"], ["cancelled", "Cancelled"], ["all", "All"]] as const;

export default async function BookingsPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requireAdmin();
  const q = await searchParams, view = one(q.view), text = one(q.q);
  const items = await listBookings({ view, text });
  return (
    <>
      <h1 className="display h2">Bookings</h1>
      <form className="mt-6 flex max-w-xl gap-3">
        <input type="hidden" name="view" value={view} />
        <input name="q" defaultValue={text} aria-label="Search by name, mobile number or reference" placeholder="Name, mobile number or reference" className="field" />
        <button className="btn btn-brick">Search</button>
      </form>
      <nav aria-label="Filter" className="mt-5 flex flex-wrap gap-x-6 gap-y-1">
        {VIEWS.map(([v, l]) => <Link key={v} href={`/admin/bookings?${new URLSearchParams({ view: v, q: text })}`} aria-current={view === v ? "page" : undefined} className="py-2 font-semibold underline-offset-8 aria-[current]:underline aria-[current]:decoration-brick aria-[current]:decoration-[3px]">{l}</Link>)}
      </nav>
      {items.length ? <ul className="mt-5">{items.map((b) => <BookingRow key={b.ref} b={b} />)}</ul> : <p className="mt-8 text-soft">{text ? "No booking matches that search." : "No bookings here yet."}</p>}
      {items.length === 200 && <p className="mt-4 font-semibold">Showing the first 200. Search to narrow the list.</p>}
    </>
  );
}
