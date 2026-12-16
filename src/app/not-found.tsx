import Link from "next/link";
import { Mark } from "@/components/mark";

export default function NotFound() {
  return (
    <main className="wrap flex min-h-svh flex-col items-start justify-center py-20">
      <Mark className="h-16 w-16" />
      <h1 className="display h2 mt-6">There is no page here</h1>
      <p className="mt-3">The address may be mistyped, or the room may no longer be offered.</p>
      <Link href="/" className="btn btn-brick mt-6">Go to Hotel Sun</Link>
    </main>
  );
}
