import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Mark } from "@/components/mark";
import { isAdmin } from "@/lib/session";
import { LoginForm } from "../forms";

export const metadata: Metadata = { title: "Hotel desk", robots: { index: false, follow: false } };

export default async function Login() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="flex min-h-svh items-center justify-center bg-night p-4">
      <div className="w-full max-w-sm rounded-[14px] bg-paper p-7">
        <Mark className="h-12 w-12" />
        <h1 className="display h3 mt-4">Hotel desk</h1>
        <LoginForm />
      </div>
    </main>
  );
}
