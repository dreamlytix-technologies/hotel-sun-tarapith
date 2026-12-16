/** Places around Tarapith. Coordinates from Wikipedia; distance and direction are worked out from them. */
export const PLACES = [
  { name: "Birchandrapur", lat: 24.0614, lon: 87.8478, note: "Ekachakra Dham, the birthplace of Nityananda, with several Vaishnav temples.", side: "start" },
  { name: "Rampurhat station", lat: 24.1792, lon: 87.7819, note: "The railway junction most visitors arrive at. Autos, taxis and buses run from here to the temple.", side: "end" },
  { name: "Maluti", lat: 24.15, lon: 87.6667, note: "A village of old terracotta temples, just across the Jharkhand border.", side: "end" },
  { name: "Nalhati", lat: 24.294, lon: 87.839, note: "Home of the Nalhateswari temple, one of the Shakti Peethas.", side: "start" },
  { name: "Santiniketan", lat: 23.68, lon: 87.68, note: "Rabindranath Tagore's university town.", side: "end" },
  { name: "Massanjore dam", lat: 24.1068, lon: 87.3084, note: "A reservoir on the Mayurakshi river, among low hills.", side: "start" },
  { name: "Bakreshwar", lat: 23.8812, lon: 87.3764, note: "Hot springs beside a Shiva temple and Shakti Peetha.", side: "start" },
] as const;

const CC = { licence: "CC BY-SA 4.0", licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/" };
export const PHOTOS = {
  day: { src: "/photos/temple_day.jpg", alt: "The red front of the Tara Ma temple with its curved white, green and yellow bands", by: "Pinakpani", url: "https://commons.wikimedia.org/wiki/File:Tarapith_Kali_temple_at_Tarapith_01.jpg", ...CC },
  night: { src: "/photos/temple_night.jpg", alt: "The temple courtyard at night, full of visitors and strung with violet lights", by: "Souravs2504", url: "https://commons.wikimedia.org/wiki/File:Tarapith_Temple_02-04-2022.jpg", ...CC },
  hall: { src: "/photos/temple_hall.jpg", alt: "Visitors on the steps of the arched hall in the temple complex, with the tower behind", by: "Pinakpani", url: "https://commons.wikimedia.org/wiki/File:Tarapith_Temple_complex_01.jpg", ...CC },
} as const;
