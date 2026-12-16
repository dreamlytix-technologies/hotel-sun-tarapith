import type { Metadata } from "next";
import { FindForm } from "@/components/small_forms";
import { one, type Query } from "@/lib/stay";

export const metadata: Metadata = { title: "My booking" };

export default async function FindPage({ searchParams }: { searchParams: Promise<Query> }) {
  return (
    <div className="wrap py-10 md:py-16">
      <h1 className="display h2">Find your booking</h1>
      <p className="mt-2 mb-7 max-w-[36rem] text-soft">See your dates, print your slip or cancel. Your reference starts with HS.</p>
      <FindForm given={one((await searchParams).ref).slice(0, 20)} />
    </div>
  );
}
