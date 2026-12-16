import type { MetadataRoute } from "next";
import { listRooms } from "@/lib/booking";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rooms = await listRooms();
  return ["/", "/book", "/tarapith", "/contact", "/policies", ...rooms.map((r) => `/rooms/${r.slug}`)].map((p) => ({ url: siteUrl + p }));
}
