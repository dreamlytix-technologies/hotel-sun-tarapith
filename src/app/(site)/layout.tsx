import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-ctl bg-sun px-4 py-2 font-bold text-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
      <div className="relative">
        <Header />
        <main id="main" className="min-h-[60vh]">{children}</main>
      </div>
      <Footer />
    </>
  );
}
