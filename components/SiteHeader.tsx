import Link from "next/link";
import { SunIcon } from "./Icons";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-navy"
          aria-label="Iyade home"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-navy text-amber-300">
            <SunIcon className="h-5 w-5" />
          </span>
          Iyade
        </Link>

        <nav
          className="flex items-center gap-4 text-sm font-medium text-slate-600 sm:gap-6"
          aria-label="Main"
        >
          <Link href="/#how-it-works" className="hidden hover:text-navy md:inline">
            How it works
          </Link>
          <Link href="/#states" className="hover:text-navy">
            States
          </Link>
          <Link href="/#faq" className="hidden hover:text-navy sm:inline">
            FAQ
          </Link>
          <Link
            href="/#calculator"
            className="rounded-lg bg-savings px-3.5 py-2 text-white transition hover:bg-savings-700"
          >
            Get Estimate
          </Link>
        </nav>
      </div>
    </header>
  );
}
