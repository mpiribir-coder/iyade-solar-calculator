import type { Metadata } from "next";
import RoofReplacementCalculator from "../../components/RoofReplacementCalculator";
import { SITE_NAME, SITE_URL } from "../../utils/site";

const PAGE_PATH = "/roof-replacement-calculator";
const PAGE_TITLE = "Roof Replacement Cost Calculator – Free Estimate by Material";
const PAGE_DESCRIPTION =
  "Estimate your roof replacement cost in seconds. Compare asphalt, architectural shingle, metal and tile by roof size and pitch, see a low–high range and expected lifespan, then get free local quotes.";

const canonicalUrl = `${SITE_URL.replace(/\/+$/, "")}${PAGE_PATH}`;

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: canonicalUrl,
  },
  openGraph: {
    title: `${PAGE_TITLE} | ${SITE_NAME}`,
    description: PAGE_DESCRIPTION,
    url: canonicalUrl,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE_TITLE} | ${SITE_NAME}`,
    description: PAGE_DESCRIPTION,
  },
};

export default function RoofReplacementCalculatorPage() {
  return (
    <div className="bg-slate-50">
      <section className="bg-[#0F172A] text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
            Free roofing estimate
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Roof Replacement Cost Calculator
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
            See what a new roof is likely to cost for your home. Pick your roof size, slope and
            material to get an average price, a realistic low–high range and how many years you can
            expect it to last.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <RoofReplacementCalculator />

        <section className="mt-14 grid gap-6 md:grid-cols-3" aria-label="How the estimate works">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#0F172A]">How we calculate it</h2>
            <p className="mt-2 text-sm text-slate-600">
              Roof area × pitch factor × material price per square foot, plus a 10% allowance for
              cutting waste, overlap and starter courses.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#0F172A]">Why pitch matters</h2>
            <p className="mt-2 text-sm text-slate-600">
              Steeper roofs take more labor, safety equipment and time. We apply 1.00x for low, 1.15x
              for medium and 1.35x for steep roofs.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#0F172A]">Get an exact price</h2>
            <p className="mt-2 text-sm text-slate-600">
              Every roof is different. Use the quote form under your estimate and local roofers will
              confirm the real number after a quick inspection.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
