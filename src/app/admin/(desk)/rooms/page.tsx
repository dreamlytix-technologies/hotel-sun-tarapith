import { listRooms } from "@/lib/booking";
import { requireAdmin } from "@/lib/session";
import { RoomForm } from "../../forms";

export default async function RoomsPage() {
  await requireAdmin();
  const rooms = await listRooms(true);
  return (
    <>
      <h1 className="display h2">Rooms and rates</h1>
      <p className="mt-2 mb-7 max-w-[40rem] text-soft">Changes show on the website straight away.</p>
      {rooms.map((r) => <RoomForm key={r.slug} room={r} />)}
    </>
  );
}
