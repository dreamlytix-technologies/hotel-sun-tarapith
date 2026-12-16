/**
 * Everything the hotel may want to change that is not a room or a rate.
 * Rooms and rates are edited at /admin/rooms.
 *
 * While `sample` is true every page carries a "concept preview" strip, the sample phone and email are
 * not clickable, and the site stays out of search engines.
 * Set it to false once the hotel has confirmed the details below and the rooms in the admin.
 */
export const site = {
  sample: true as boolean,
  name: "Hotel Sun",
  town: "Tarapith",
  region: "Birbhum, West Bengal",
  // Whatever is left empty is hidden on the site.
  phone: "+91 00000 00000" as string, // SAMPLE
  whatsapp: "" as string, // digits with country code, e.g. 919800000000
  email: "stay@hotelsun.example" as string, // SAMPLE
  address: "Temple Road, Tarapith, Birbhum, West Bengal 731233",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Tarapith+Temple" as string, // temple, until the hotel gives its own pin
  checkIn: "12 noon",
  checkOut: "11 am",
  maxNights: 14,
  maxRooms: 5,
  bookAheadDays: 240,
};

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3107";
export const isLive = process.env.SITE_ENV === "production" && !site.sample;
