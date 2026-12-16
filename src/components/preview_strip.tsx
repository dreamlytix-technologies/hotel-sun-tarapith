import { site } from "@/lib/site";

export function PreviewStrip() {
  if (!site.sample) return null;
  return (
    <p className="no-print flex h-8 items-center justify-center whitespace-nowrap bg-sun px-3 text-[0.82rem] font-semibold text-ink sm:text-[0.92rem]">
      Concept preview.&nbsp;<span className="sm:hidden">Photos and details are samples.</span>
      <span className="hidden sm:inline">Photos, rooms, rates, facilities and contact details are samples.</span>
    </p>
  );
}
