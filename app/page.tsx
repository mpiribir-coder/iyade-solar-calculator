import SolarCalculator from "../components/SolarCalculator";
import FAQ from "../components/FAQ";
import StateDirectory from "../components/StateDirectory";
import { CheckIcon } from "../components/Icons";
import { FEDERAL_SOLAR_CREDIT_RATE, MAX_TOTAL_INCENTIVE_RATE } from "../data/statesData";
import {
  ANALYSIS_YEARS,
  BILL_OFFSET_RATE,
  MAX_SYSTEM_KW,
  MIN_SYSTEM_KW,
  SYSTEM_EFFICIENCY,
  UTILITY_INFLATION_MULTIPLIER,
  formatPercent,
} from "../utils/solarMath";

const STEPS = [
  {
    n: "1",
    title: "Estimate your usage",
    formula: "Monthly kWh = monthly bill ÷ your state's $/kWh rate",
    body: "Your bill and your state's average residential electricity rate tell us roughly how much power you use each month.",
  },
  {
    n: "2",
    title: "Size the system",
    formula: `kW = kWh ÷ (30 days × peak sun hours × ${SYSTEM_EFFICIENCY.toFixed(2)} × shading factor)`,
    body: `Shading factors are 1.00 (full sun), 0.85 (partial) and 0.70 (heavy). The size is kept between ${MIN_SYSTEM_KW.toFixed(1)} and ${MAX_SYSTEM_KW.toFixed(1)} kW and panel count assumes 400W panels.`,
  },
  {
    n: "3",
    title: "Price the project",
    formula: "Gross cost = kW × 1,000 × your state's $/watt",
    body: "Installed cost per watt varies by state labor, permitting and market competition.",
  },
  {
    n: "4",
    title: "Subtract incentives, add the roof",
    formula: `Net cost = gross − gross × min(federal ${formatPercent(FEDERAL_SOLAR_CREDIT_RATE)} + state %, ${formatPercent(MAX_TOTAL_INCENTIVE_RATE)}) + roof`,
    body: "If you choose \"Needs Replacement\" and bundle the roof, your state's average roof replacement cost is added to the project.",
  },
  {
    n: "5",
    title: "Payback and 25-year savings",
    formula: `Payback = net cost ÷ (bill × 12 × ${formatPercent(BILL_OFFSET_RATE)}); 25-yr = annual savings × ${ANALYSIS_YEARS} × ${UTILITY_INFLATION_MULTIPLIER.toFixed(2)} − net cost`,
    body: "We assume the system offsets 90% of your bill and apply a simple 3% adjustment for rising utility rates.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6 sm:pb-14 sm:pt-16">
          <p className="inline-flex rounded-full bg-savings-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-savings-700">
            Free solar &amp; roof calculator · All 50 states
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-navy sm:text-5xl">
            See what solar panels (and a new roof) would really cost and save you
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
            Enter your ZIP code and monthly electric bill to get an instant estimate of system size, cost after
            incentives, payback period and 25-year savings, based on your state&apos;s real averages.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-700">
            {["Instant results, no sign-up", "Local rates and sun hours", "Compare licensed installers for free"].map(
              (t) => (
                <li key={t} className="flex items-center gap-2">
                  <CheckIcon className="h-4 w-4 text-savings" />
                  {t}
                </li>
              )
            )}
          </ul>
        </div>
      </section>

      {/* Calculator */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <SolarCalculator initialStateCode="TX" />
      </section>

      {/* How ROI is calculated */}
      <section
        id="how-it-works"
        aria-labelledby="how-heading"
        className="scroll-mt-24 border-y border-slate-100 bg-slate-50"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 id="how-heading" className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            How Solar ROI Is Calculated
          </h2>
          <p className="mt-2 max-w-2xl text-slate-600">
            No black box. Every number comes from five transparent steps using public, state-level averages.
          </p>

          <ol className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-sm font-bold text-white">
                    {s.n}
                  </span>
                  <h3 className="font-semibold text-navy">{s.title}</h3>
                </div>
                <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs leading-relaxed text-slate-700">
                  {s.formula}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <FAQ />
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
        <StateDirectory />
      </div>
    </>
  );
}
