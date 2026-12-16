import { listRooms } from "@/lib/booking";
import { addDays, istDate } from "@/lib/dates";
import { requireAdmin } from "@/lib/session";
import { DeskForm } from "../../forms";

export default async function NewBooking() {
  await requireAdmin();
  const today = istDate(), rooms = await listRooms();
  return (
    <>
      <h1 className="display h2">Add a booking</h1>
      <p className="mt-2 mb-7 max-w-[40rem] text-soft">For guests who phone or walk in. It takes rooms from the same stock as the website, so add every booking here.</p>
      <DeskForm rooms={rooms.map(({ slug, name, sleeps }) => ({ slug, name, sleeps }))} today={today} tomorrow={addDays(today, 1)} />
    </>
  );
}
