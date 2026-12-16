import type { Metadata } from "next";
import Link from "next/link";
import { Mark } from "@/components/mark";
import { requireAdmin } from "@/lib/session";
import { logoutAction } from "../actions";

export const metadata: Metadata = { title: "Hotel desk", robots: { index: false, follow: false } };

const NAV = [["/admin", "Today"], ["/admin/bookings", "Bookings"], ["/admin/new", "Add booking"], ["/admin/rooms", "Rooms and rates"]] as const;

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="bg-night text-white">
        <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-1 py-3">
          <Link href="/" className="flex items-center gap-2.5"><Mark className="h-8 w-8" /><span className="display text-lg">Hotel desk</span></Link>
          <nav aria-label="Desk" className="order-last flex w-full gap-5 overflow-x-auto font-semibold md:order-none md:w-auto">
            {NAV.map(([h, l]) => <Link key={h} href={h} className="whitespace-nowrap py-2.5 underline-offset-8 hover:underline">{l}</Link>)}
          </nav>
          <form action={logoutAction} className="ml-auto"><button className="link py-2">Sign out</button></form>
        </div>
      </header>
      <main className="wrap py-8 md:py-10">{children}</main>
    </>
  );
}
