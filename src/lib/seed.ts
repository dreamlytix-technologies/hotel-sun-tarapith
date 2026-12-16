import type { Room } from "./models.ts";

/** SAMPLE rooms. Real names, rates and counts come from the hotel; edit them at /admin/rooms. */
export const sampleRooms: Room[] = [
  {
    slug: "double-room", name: "Double room", sleeps: 2, beds: ["double"], cloth: "gamcha",
    summary: "One double bed and a fan. The simplest room, for a one-night darshan trip.",
    features: ["About 130 sq ft", "Ceiling fan", "Attached bathroom", "Hot water", "Towels and bed linen", "Free Wi-Fi"],
    photos: ["/photos/sample/double_1.jpg", "/photos/sample/double_2.jpg", "/photos/sample/bathroom_1.jpg"], rate: 1200, total: 8, active: true, order: 1,
  },
  {
    slug: "ac-double-room", name: "AC double room", sleeps: 2, beds: ["double"], cloth: "taant",
    summary: "One double bed with air conditioning, for the hot months from April onward.",
    features: ["About 160 sq ft", "Air conditioning", "Attached bathroom", "Hot water", "Television", "Free Wi-Fi", "Towels and bed linen", "Table and chairs"],
    photos: ["/photos/sample/ac_double_1.jpg", "/photos/sample/ac_double_2.jpg", "/photos/sample/bathroom_2.jpg"], rate: 1800, total: 10, active: true, order: 2,
  },
  {
    slug: "ac-family-room", name: "AC family room", sleeps: 4, beds: ["double", "double"], cloth: "kantha",
    summary: "Two double beds in one room, so parents and children stay together.",
    features: ["About 260 sq ft", "Air conditioning", "Attached bathroom", "Hot water", "Television", "Free Wi-Fi", "Towels and bed linen", "Wardrobe"],
    photos: ["/photos/sample/family_1.jpg", "/photos/sample/family_2.jpg", "/photos/sample/bathroom_1.jpg"], rate: 2800, total: 6, active: true, order: 3,
  },
  {
    slug: "group-room", name: "Group room", sleeps: 6, beds: ["double", "double", "single", "single"], cloth: "batik",
    summary: "Two double beds and two singles, for relatives or friends travelling together.",
    features: ["About 340 sq ft", "Ceiling fans", "Attached bathroom", "Hot water", "Television", "Free Wi-Fi", "Towels and bed linen", "Extra luggage space"],
    photos: ["/photos/sample/group_1.jpg", "/photos/sample/group_2.jpg", "/photos/sample/bathroom_2.jpg"], rate: 3600, total: 3, active: true, order: 4,
  },
];
