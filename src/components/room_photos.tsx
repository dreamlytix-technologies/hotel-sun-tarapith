"use client";

import Image from "next/image";
import { useState } from "react";

export function RoomPhotos({ name, photos }: { name: string; photos: string[] }) {
  const [at, setAt] = useState(0);
  const prev = () => setAt((at - 1 + photos.length) % photos.length);
  const next = () => setAt((at + 1) % photos.length);

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl bg-mist shadow-md ring-1 ring-ink/5">
        <Image src={photos[at]} alt={`${name}, photo ${at + 1} of ${photos.length}`} width={1400} height={1050} loading="eager" sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] w-full object-cover" />
        {photos.length > 1 && (
          <>
            <div className="absolute right-3 bottom-3 rounded-full bg-night/75 px-3 py-1 text-[0.85rem] font-semibold text-white backdrop-blur-sm tabular-nums">
              {at + 1} / {photos.length}
            </div>
            <button type="button" onClick={prev} aria-label="Previous photo" className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-night/70 text-white shadow-md backdrop-blur-sm transition-colors hover:bg-night">
              ←
            </button>
            <button type="button" onClick={next} aria-label="Next photo" className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-night/70 text-white shadow-md backdrop-blur-sm transition-colors hover:bg-night">
              →
            </button>
          </>
        )}
      </div>
      {photos.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {photos.map((src, i) => (
            <button key={src} type="button" onClick={() => setAt(i)} aria-label={`Show photo ${i + 1}`} aria-pressed={i === at} className="overflow-hidden rounded-xl border-[3px] border-transparent opacity-75 transition-all hover:opacity-100 aria-pressed:border-brick aria-pressed:opacity-100">
              <Image src={src} alt="" width={1400} height={1050} sizes="12rem" className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
