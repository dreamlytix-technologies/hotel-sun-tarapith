/** The curved painted bands above the temple doors, used as the top edge of a section. */
const BANDS = [
  ["#f4f1ea", 0], ["#178258", 13], ["#f4f1ea", 21], ["#f3bd25", 31], ["#f4f1ea", 44], ["#178258", 50], ["#f3bd25", 58], ["#9c1f23", 64],
] as const;

export function Cornice({ from }: { from: string }) {
  return (
    <svg viewBox="0 0 1200 170" preserveAspectRatio="none" aria-hidden className="block h-[clamp(5rem,13vw,11rem)] w-full" style={{ background: from }}>
      {BANDS.map(([fill, y], i) => (
        <path key={i} fill={fill} d={`M0 ${100 + y} Q600 ${y - 88} 1200 ${100 + y} V171 H0Z`} />
      ))}
    </svg>
  );
}
