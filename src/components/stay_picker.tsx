"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";
import { addDays, monthName, nightsBetween, plural, shortDate } from "@/lib/dates";
import { newMoonDates } from "@/lib/sky";
import { site } from "@/lib/site";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const first = (d: string) => `${d.slice(0, 7)}-01`;
const shiftMonth = (d: string, n: number) => {
  const t = new Date(`${first(d)}T00:00:00Z`);
  t.setUTCMonth(t.getUTCMonth() + n);
  return t.toISOString().slice(0, 10);
};

/** Dates + guests. Opens a calendar sheet, then goes to the rooms free on those dates. */
export function StayPicker({ today, checkIn = "", checkOut = "", guests = 2, room, submit = "Search" }: {
  today: string; checkIn?: string; checkOut?: string; guests?: number; room?: string; submit?: string;
}) {
  const router = useRouter();
  const sheet = useRef<HTMLDialogElement>(null);
  const [a, setA] = useState(checkIn);
  const [b, setB] = useState(checkOut);
  const [n, setN] = useState(guests);
  const [month, setMonth] = useState(first(checkIn || today));
  const [pending, start] = useTransition();
  const last = addDays(today, site.bookAheadDays);
  const moons = useMemo(() => new Set(newMoonDates(today, site.bookAheadDays + 31)), [today]);

  function pick(d: string) {
    if (a && !b && d > a && nightsBetween(a, d) <= site.maxNights) setB(d);
    else { setA(d); setB(""); }
  }

  function go() {
    const startDate = a || today;
    const endDate = b && b > startDate ? b : addDays(startDate, 1);
    const q = new URLSearchParams({ in: startDate, out: endDate, guests: String(n) });
    if (room) q.set("room", room);
    sheet.current?.close();
    start(() => router.push(`/book?${q}`));
  }

  const prompt = !a ? "Choose your check-in date" : !b ? "Now choose your check-out date" : `${shortDate(a)} to ${shortDate(b)}, ${plural(nightsBetween(a, b), "night")}`;

  return (
    <div className="rounded-2xl border border-white/75 bg-paper/95 p-3.5 text-ink shadow-[0_20px_50px_rgb(4_12_34/.32)] backdrop-blur-md md:p-5">
      <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto_auto] md:items-end">
        <button type="button" onClick={() => sheet.current?.showModal()} className="contents text-left" aria-label={`Dates: ${prompt}`}>
          <span className="grid grid-cols-2 gap-3 md:contents">
            <span className="group block text-left">
              <span className="label text-[0.9rem] text-soft">Check-in</span>
              <span className="field flex items-center justify-between gap-2 whitespace-nowrap font-medium group-hover:border-ink">
                <span className={a ? "text-ink" : "text-soft"}>{a ? shortDate(a) : "Add date"}</span>
                <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-soft" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
                  <rect x="3" y="4" width="14" height="13" rx="2" /><path d="M3 8h14M7 2v3M13 2v3" />
                </svg>
              </span>
            </span>
            <span className="group block text-left">
              <span className="label text-[0.9rem] text-soft">Check-out</span>
              <span className="field flex items-center justify-between gap-2 whitespace-nowrap font-medium group-hover:border-ink">
                <span className={b ? "text-ink" : "text-soft"}>{b ? shortDate(b) : "Add date"}</span>
                <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-soft" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
                  <rect x="3" y="4" width="14" height="13" rx="2" /><path d="M3 8h14M7 2v3M13 2v3" />
                </svg>
              </span>
            </span>
          </span>
        </button>
        <div className="grid grid-cols-[auto_1fr] items-end gap-3 md:contents">
          <div role="group" aria-label="Guests">
            <span className="label text-[0.9rem] text-soft">Guests</span>
            <div className="field flex items-center gap-1 !px-1 !py-0">
              <button type="button" className="h-10 w-10 rounded-md text-xl leading-none transition-colors hover:bg-mist disabled:opacity-35" aria-label="One guest fewer" disabled={n <= 1} onClick={() => setN(n - 1)}>−</button>
              <output className="w-7 text-center font-semibold tabular-nums">{n}</output>
              <button type="button" className="h-10 w-10 rounded-md text-xl leading-none transition-colors hover:bg-mist disabled:opacity-35" aria-label="One guest more" disabled={n >= 30} onClick={() => setN(n + 1)}>+</button>
            </div>
          </div>
          <button type="button" className="btn btn-brick px-6" disabled={pending} onClick={go}>
            <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="9" cy="9" r="6" /><path d="m14 14 4 4" strokeLinecap="round" />
            </svg>
            {pending ? "Searching…" : submit}
          </button>
        </div>
      </div>

      <dialog ref={sheet} className="sheet" aria-label="Choose your dates" onClick={(e) => { if (e.target === sheet.current) sheet.current?.close(); }}>
        <div className="p-4 md:p-6">
          <div className="flex items-start justify-between gap-4">
            <p className="display h3" aria-live="polite">{prompt}</p>
            <button type="button" className="-mr-2 -mt-2 h-11 w-11 shrink-0 text-3xl leading-none" aria-label="Close" onClick={() => sheet.current?.close()}>×</button>
          </div>
          <div className="mt-4 grid gap-x-8 gap-y-5 md:grid-cols-2">
            {[0, 1].map((i) => {
              const m = shiftMonth(month, i);
              const lead = (new Date(`${m}T00:00:00Z`).getUTCDay() + 6) % 7;
              const days = nightsBetween(m, shiftMonth(m, 1));
              return (
                <div key={m} className={i ? "hidden md:block" : ""}>
                  <div className="flex h-11 items-center justify-between">
                    <button type="button" aria-label="Previous month" disabled={month <= first(today)} onClick={() => setMonth(shiftMonth(month, -1))} className={`h-11 w-11 text-xl disabled:opacity-25 ${i ? "invisible" : ""}`}>←</button>
                    <h3 className="font-bold">{monthName(m)}</h3>
                    <button type="button" aria-label="Next month" disabled={shiftMonth(month, 1) > last} onClick={() => setMonth(shiftMonth(month, 1))} className={`h-11 w-11 text-xl disabled:opacity-25 ${i ? "" : "md:invisible"}`}>→</button>
                  </div>
                  <div className="grid grid-cols-7 text-center text-[0.85rem] text-soft" aria-hidden>{WEEK.map((d) => <span key={d}>{d}</span>)}</div>
                  <div className="mt-1 grid grid-cols-7 gap-y-1">
                    {Array.from({ length: days }, (_, k) => {
                      const d = addDays(m, k), end = d === a || d === b, inside = a && b && d > a && d < b, moon = moons.has(d);
                      return (
                        <button
                          key={d} type="button" disabled={d < today || d > last} onClick={() => pick(d)}
                          style={k ? undefined : { gridColumnStart: lead + 1 }}
                          aria-pressed={end} aria-label={`${shortDate(d)}${moon ? ", new moon" : ""}`}
                          className={`relative h-11 tabular-nums disabled:text-[#a9b5bf] ${end ? "rounded-ctl bg-brick font-bold text-white" : inside ? "bg-[#f8dfdc]" : "rounded-ctl enabled:hover:bg-mist"}`}
                        >
                          {k + 1}
                          {moon && <span className={`absolute bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full ${end ? "bg-sun" : d < today ? "bg-line" : "bg-night"}`} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
            <p className="flex items-center gap-2 text-[0.95rem]"><span className="h-2.5 w-2.5 rounded-full bg-night" /> New moon (Amavasya), usually busier</p>
            <div className="flex gap-3">
              {(a || b) && <button type="button" className="btn btn-line" onClick={() => { setA(""); setB(""); }}>Clear</button>}
              <button type="button" className="btn btn-brick" disabled={!a || !b} onClick={go}>{submit}</button>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
