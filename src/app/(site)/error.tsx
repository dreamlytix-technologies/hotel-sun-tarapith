"use client";

export default function SiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap pt-32 pb-24">
      <h1 className="display h2">This page did not load</h1>
      <p className="mt-4 max-w-prose">The booking system is not answering right now. If you were making a booking, check My booking before trying again.</p>
      <button type="button" className="btn btn-brick mt-6" onClick={reset}>Try again</button>
    </div>
  );
}
