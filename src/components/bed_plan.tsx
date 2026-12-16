import type { Bed, Cloth } from "@/lib/models";

/** Beds seen from above, all drawn to one scale, under Bengal textiles. Stands in until the hotel's photos arrive. */
const W = { double: 150, single: 92 } as const;
const GAP = 22, PAD = 26, LEN = 196;

function Pattern({ id, cloth }: { id: string; cloth: Cloth }) {
  if (cloth === "gamcha") return (
    <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse">
      <rect width="18" height="18" fill="#fbf7ef" />
      <rect width="9" height="18" fill="#b3262b" opacity=".62" /><rect width="18" height="9" fill="#b3262b" opacity=".62" />
    </pattern>
  );
  if (cloth === "taant") return (
    <pattern id={id} width="30" height="30" patternUnits="userSpaceOnUse">
      <rect width="30" height="30" fill="#f7f3e8" />
      <path d="M15 8l3 7-3 7-3-7z" fill="#178258" /><path d="M0 0v30M30 0v30" stroke="#d9cfb4" strokeWidth="1.5" />
    </pattern>
  );
  if (cloth === "kantha") return (
    <pattern id={id} width="26" height="20" patternUnits="userSpaceOnUse">
      <rect width="26" height="20" fill="#f3bd25" />
      <path d="M1 5h7M14 5h7M8 15h7M21 15h5M0 15h2" stroke="#9c1f23" strokeWidth="2.4" strokeLinecap="round" />
    </pattern>
  );
  return (
    <pattern id={id} width="34" height="34" patternUnits="userSpaceOnUse">
      <rect width="34" height="34" fill="#1d3f75" />
      <circle cx="17" cy="17" r="8.5" fill="none" stroke="#fff" strokeWidth="2" /><circle cx="17" cy="17" r="2.6" fill="#f3bd25" />
      <circle cx="0" cy="0" r="3" fill="#fff" /><circle cx="34" cy="0" r="3" fill="#fff" /><circle cx="0" cy="34" r="3" fill="#fff" /><circle cx="34" cy="34" r="3" fill="#fff" />
    </pattern>
  );
}

export const bedText = (beds: Bed[]) => {
  const d = beds.filter((b) => b === "double").length, s = beds.length - d;
  return [d && `${d} double bed${d > 1 ? "s" : ""}`, s && `${s} single bed${s > 1 ? "s" : ""}`].filter(Boolean).join(" and ");
};

export function BedPlan({ beds, cloth, id, className }: { beds: Bed[]; cloth: Cloth; id: string; className?: string }) {
  const starts = beds.map((_, i) => PAD + beds.slice(0, i).reduce((s, b) => s + W[b] + GAP, 0));
  const width = PAD * 2 + beds.reduce((s, b) => s + W[b], 0) + GAP * (beds.length - 1);
  return (
    <svg viewBox={`0 0 ${width} ${LEN + PAD * 2}`} className={className} role="img" aria-label={`Drawing from above: ${bedText(beds)}`}>
      <defs><Pattern id={`cloth-${id}`} cloth={cloth} /></defs>
      <rect width={width} height={LEN + PAD * 2} rx="8" fill="#d9e3ea" />
      {beds.map((b, i) => {
        const w = W[b], x = starts[i], pillows = b === "double" ? 2 : 1, pw = (w - 12 - (pillows - 1) * 8) / pillows;
        return (
          <g key={i}>
            <rect x={x - 3} y={PAD - 12} width={w + 6} height="14" rx="3" fill="#6d3b1f" />
            <rect x={x + 3} y={PAD + 5} width={w} height={LEN} rx="7" fill="#12243a" opacity=".18" />
            <rect x={x} y={PAD} width={w} height={LEN} rx="7" fill="#fff" />
            {Array.from({ length: pillows }, (_, p) => (
              <rect key={p} x={x + 6 + p * (pw + 8)} y={PAD + 8} width={pw} height="36" rx="9" fill="#eef3f6" stroke="#c3d0da" strokeWidth="1.5" />
            ))}
            <path d={`M${x} ${PAD + 66}h${w}v${LEN - 73}a7 7 0 0 1-7 7h-${w - 14}a7 7 0 0 1-7-7z`} fill={`url(#cloth-${id})`} />
            <rect x={x} y={PAD + 56} width={w} height="17" fill="#fff" stroke="#c3d0da" strokeWidth="1.5" />
          </g>
        );
      })}
    </svg>
  );
}
