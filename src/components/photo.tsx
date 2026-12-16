import Image from "next/image";
import { PHOTOS } from "@/lib/places";

export function Photo({ name, className = "", sizes, eager }: { name: keyof typeof PHOTOS; className?: string; sizes: string; eager?: boolean }) {
  const p = PHOTOS[name];
  return (
    <figure>
      <Image src={p.src} alt={p.alt} width={1600} height={1200} sizes={sizes} loading={eager ? "eager" : "lazy"} className={`w-full object-cover ${className}`} />
      <figcaption className="pt-2 text-[0.85rem]">
        Photo: <a className="link" href={p.url}>{p.by}</a>, <a className="link" href={p.licenceUrl}>{p.licence}</a>, resized
      </figcaption>
    </figure>
  );
}
