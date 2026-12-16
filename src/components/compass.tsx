import { PLACES } from "@/lib/places";
import { fromTarapith } from "@/lib/sky";

// Square-root scale, so near places do not pile up in the middle.
const R = (km: number) => Math.sqrt(km / 60) * 270;

/** Map of real directions and straight-line distances with Tarapith as the sun in the middle. */
export function Compass({ className }: { className?: string }) {
  return (
    <svg viewBox="-330 -300 660 620" className={className} role="img" aria-label="Compass map of places around Tarapith; the same places are listed in text on this page">
      {[10, 25, 50].map((km) => (
        <g key={km}>
          <circle r={R(km)} fill="none" stroke="currentColor" strokeOpacity=".4" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
          <text x={R(km) * Math.sin(1.15)} y={-R(km) * Math.cos(1.15)} dx="6" fontSize="17" fill="currentColor">{km} km</text>
        </g>
      ))}
      <path d="M0 -296l9 20h-18z" fill="#f3bd25" />
      <text y="-258" textAnchor="middle" fontSize="19" fontWeight="700" fill="currentColor">N</text>
      {PLACES.map((p) => {
        const { km, bearing } = fromTarapith(p.lat, p.lon), a = (bearing * Math.PI) / 180;
        const x = R(km) * Math.sin(a), y = -R(km) * Math.cos(a);
        return (
          <g key={p.name}>
            <line x1={x * 0.14} y1={y * 0.14} x2={x} y2={y} stroke="#f3bd25" strokeWidth="2" strokeOpacity=".75" />
            <circle cx={x} cy={y} r="8" fill="#fff" stroke="#f3bd25" strokeWidth="4" />
            <text x={x + (p.side === "end" ? -15 : 15)} y={y + (p.name === "Massanjore dam" ? 28 : 7)} textAnchor={p.side} fontSize="22" fontWeight="650" fill="currentColor" stroke="var(--map-bg)" strokeWidth="6" paintOrder="stroke">{p.name}</text>
          </g>
        );
      })}
      <circle r="27" fill="#f3bd25" />
      <path transform="translate(-27 -27) scale(.844)" fill="#9c1f23" d="M32 6l4.6 14.900 13.800-7.300-7.300 13.800L58 32l-14.900 4.600 7.300 13.800-13.800-7.300L32 58l-4.600-14.900-13.800 7.300 7.300-13.800L6 32l14.900-4.600-7.300-13.800 13.800 7.300z" />
    </svg>
  );
}
