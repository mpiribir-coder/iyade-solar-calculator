import type { Metadata } from "next";
import HeatPumpFurnaceCalculator from "../../components/HeatPumpFurnaceCalculator";
import { SITE_NAME, SITE_URL } from "../../utils/site";

const PAGE_PATH = "/heat-pump-vs-furnace-calculator";
const PAGE_TITLE = "Heat Pump vs. Furnace Savings Calculator – Cost, Payback & 15-Year Savings";
const PAGE_DESCRIPTION =
  "Compare a heat pump with your gas, oil or electric furnace. Estimate net installation cost, annual heating savings, payback period and 15-year net savings for your home and climate.";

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

export default function HeatPumpVsFurnaceCalculatorPage() {
  return (
    <div className="bg-slate-50">
      <section className="bg-[#0F172A] text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
            Heating savings estimate
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Heat Pump vs. Furnace Savings Calculator
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
            Find out whether switching to a heat pump pays off. Enter your home size, current
            heating system, climate and monthly heating bill to see your net cost, yearly savings,
            payback and 15-year result.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <HeatPumpFurnaceCalculator />

        <section className="mt-14 grid gap-6 md:grid-cols-3" aria-label="How the estimate works">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#0F172A]">How we calculate it</h2>
            <p className="mt-2 text-sm text-slate-600">
              We compare the cost of delivering the same heat with your current furnace and with a
              heat pump, using average U.S. energy prices and a seasonal efficiency for your climate.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#0F172A]">Where savings are biggest</h2>
            <p className="mt-2 text-sm text-slate-600">
              Homes heated with oil, propane or electric resistance usually save the most. Replacing
              low-cost natural gas in a very cold climate often saves little on heating alone.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#0F172A]">Incentives have changed</h2>
            <p className="mt-2 text-sm text-slate-600">
              The federal 25C tax credit ended after 2025. State, utility and local rebates still
              exist, so ask installers to check what you qualify for.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
