"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { site } from "@/lib/site";
import { Mark } from "./mark";

const LINKS = [["/#rooms", "Rooms"], ["/tarapith", "Tarapith"], ["/contact", "Contact"], ["/booking", "My booking"]] as const;

export function Header() {
  const path = usePathname();
  const over = path === "/";
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => { if (menu.current) menu.current.open = false; };
  return (
    <header className={over ? "absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-night/65 via-night/25 to-transparent text-white" : "sticky top-0 z-30 border-b border-line/80 bg-paper/90 backdrop-blur-md"}>
      <div className="wrap flex h-[4.75rem] items-center gap-3 md:gap-6">
        <Link href="/" className="group flex items-center gap-2.5 whitespace-nowrap leading-none">
          <Mark className="transition-transform duration-200 group-hover:scale-105" />
          <span>
            <span className="display block text-[1.35rem] ![text-wrap:nowrap]">{site.name}</span>
            <span className={`block pt-0.5 text-[0.88rem] font-medium ${over ? "text-white/85" : "text-soft"}`}>{site.town}</span>
          </span>
        </Link>
        <nav aria-label="Main" className="ml-auto hidden items-center gap-1.5 font-semibold md:flex">
          {LINKS.map(([href, label]) => {
            const active = href !== "/#rooms" && path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`rounded-ctl px-3.5 py-2 transition-colors ${
                  active
                    ? over ? "bg-white/20 text-white" : "bg-mist text-ink"
                    : over ? "hover:bg-white/15" : "hover:bg-mist/80"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <Link href="/book" className="btn btn-sun ml-auto !min-h-11 !gap-[0.3em] whitespace-nowrap max-sm:!px-4 md:ml-2">Book<span className="hidden sm:inline">a room</span></Link>
        <details ref={menu} className="relative md:hidden">
          <summary className="flex h-11 w-10 list-none items-center justify-center rounded-ctl transition-colors hover:bg-white/15 [&::-webkit-details-marker]:hidden" aria-label="Menu">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M3 7h18M3 12h18M3 17h18" /></svg>
          </summary>
          <nav aria-label="Main" className="absolute right-0 top-13 z-30 w-56 rounded-2xl border border-line bg-paper p-2 font-semibold text-ink shadow-2xl">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href} onClick={close} className="block rounded-ctl px-3.5 py-3 transition-colors hover:bg-mist">{label}</Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
