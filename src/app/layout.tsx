import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Anek_Latin } from "next/font/google";
import { isLive, site, siteUrl } from "@/lib/site";
import "./globals.css";

const latin = Anek_Latin({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-anek", display: "swap" });
const bangla = Anek_Bangla({ subsets: ["bengali"], variable: "--font-anek-bangla", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${site.name}, ${site.town}: rooms and online booking`, template: `%s | ${site.name}, ${site.town}` },
  description: `Book a room at ${site.name} in ${site.town}, Birbhum. Check your dates, see the total and pay when you arrive.`,
  openGraph: {
    type: "website", siteName: `${site.name}, ${site.town}`, locale: "en_IN",
    images: [{ url: "/photos/temple_night.jpg", width: 1600, height: 1200, alt: "Tara Ma temple in Tarapith lit up at night" }],
  },
  robots: isLive ? undefined : { index: false, follow: false },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#0a1833" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${latin.variable} ${bangla.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
