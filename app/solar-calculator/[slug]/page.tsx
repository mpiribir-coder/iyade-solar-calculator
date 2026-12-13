import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SolarCalculator from "../../../components/SolarCalculator";
import StateDirectory from "../../../components/StateDirectory";
import {
  FEDERAL_SOLAR_CREDIT_RATE,
  NATIONAL_AVG_ELECTRICITY_RATE,
  STATES,
  getStateBySlug,
} from "../../../data/statesData";
import { federalCreditSummary, netMeteringExplainer, stateIncentiveSummary } from "../../../utils/copy";
import {
  DEFAULT_BILL,
  calculateSolar,
  formatPercent,
  formatRate,
  formatUSD,
} from "../../../utils/solarMath";

type PageProps = { params: Promise<{ slug: string }> };

// Only the 50 pre-rendered slugs exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return STATES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const state = getStateBySlug(slug);
  if (!state) return {};

  const title = `Solar Panel Cost & Savings Calculator for ${state.name}`;
  const description = `See what solar panels and a new roof cost in ${state.name}: ${formatRate(
    state.electricityRate
  )} electricity, ${state.peakSunHours.toFixed(1)} peak sun hours a day, net metering: ${state.netMetering}. Free ROI, payback and 25-year savings calculator.`;

  return {
    title,
    description,
    alternates: { canonical: `/solar-calculator/${state.slug}` },
    openGraph: { title, description, url: `/solar-calculator/${state.slug}`, type: "website" },
  };
}

const EXAMPLE_BILLS = [100, DEFAULT_BILL, 300, 450];

export default async function StatePage({ params }: PageProps) {
  const { slug } = await params;
  const state = getStateBySlug(slug);
  if (!state) notFound();

  // Rank 1 = highest electricity rate among the 50 states.
  const rank = STATES.filter((s) => s.electricityRate > state.electricityRate).length + 1;
  const diffPct = Math.round((state.electricityRate / NATIONAL_AVG_ELECTRICITY_RATE - 1) * 100);
  const diffText =
    diffPct === 0
      ? "right at the 50-state average"
      : `${Math.abs(diffPct)}% ${diffPct > 0 ? "above" : "below"} the 50-state average`;

  const maxRate = Math.max(...STATES.map((s) => s.electricityRate));
  const stateBar = Math.round((state.electricityRate / maxRate) * 100);
  const nationalBar = Math.round((NATIONAL_AVG_ELECTRICITY_RATE / maxRate) * 100);

  const example = calculateSolar({
    state,
    monthlyBill: DEFAULT_BILL,
    shading: "full",
    includeRoof: false,
  });

  const rows = EXAMPLE_BILLS.map((bill) => ({
    bill,
    r: calculateSolar({ state, monthlyBill: bill, shading: "full", includeRoof: false }),
  }));

  const stats = [
    { label: "Electricity rate", value: formatRate(state.electricityRate), sub: diffText },
    { label: "Peak sun hours", value: `${state.peakSunHours.toFixed(1)} / day`, sub: "Annual average" },
    { label: "Installed cost", value: `$${state.costPerWatt.toFixed(2)} / W`, sub: "Before incentives" },
    { label: "Net metering", value: state.netMetering, sub: "Export credit policy" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <Link href="/" className="hover:text-navy">
          Home
        </Link>
        <span className="mx-2">›</span>
        <Link href="/#states" className="hover:text-navy">
          Solar calculator by state
        </Link>
        <span className="mx-2">›</span>
        <span className="text-slate-700">{state.name}</span>
      </nav>

      <header className="mt-4 max-w-3xl">
        <h1 className="text-3xl font-bold leading-tight tracking-tight text-navy sm:text-4xl">
          Solar Panel Cost &amp; Savings Calculator for {state.name}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-600">
          With electricity at {formatRate(state.electricityRate)} and about {state.peakSunHours.toFixed(1)} peak sun
          hours a day, a typical {state.name} home paying {formatUSD(DEFAULT_BILL)} a month would need roughly a{" "}
          {example.recommendedSystemKw.toFixed(1)} kW system. Estimated net cost is about{" "}
          {formatUSD(example.netCost)} after incentives, with payback in around{" "}
          {example.paybackYears.toFixed(1)} years. Adjust the inputs below for your home.
        </p>
      </header>

      <div className="mt-8">
        <SolarCalculator initialStateCode={state.code} />
      </div>

      {/* At a glance */}
      <section aria-labelledby="glance-heading" className="mt-16">
        <h2 id="glance-heading" className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          Solar in {state.name} at a glance
        </h2>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <dt className="text-sm font-medium text-slate-500">{s.label}</dt>
              <dd className="mt-1 text-2xl font-bold tracking-tight text-navy">{s.value}</dd>
              <dd className="mt-1 text-sm text-slate-500">{s.sub}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Incentives */}
      <section aria-labelledby="incentives-heading" className="mt-16">
        <h2 id="incentives-heading" className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          {state.name} solar incentives and policies
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <h3 className="font-semibold text-navy">
              Federal credit {FEDERAL_SOLAR_CREDIT_RATE > 0 ? `(${formatPercent(FEDERAL_SOLAR_CREDIT_RATE)} assumed)` : ""}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{federalCreditSummary()}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <h3 className="font-semibold text-navy">
              State incentives
              {state.stateIncentivePercent > 0 ? ` (~${state.stateIncentivePercent}% modeled)` : ""}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{stateIncentiveSummary(state)}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <h3 className="font-semibold text-navy">Net metering: {state.netMetering}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {netMeteringExplainer(state.netMetering, state.name)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <h3 className="font-semibold text-navy">Roof replacement in {state.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              A full asphalt shingle roof replacement on a typical 2,000 sq ft home averages about{" "}
              {formatUSD(state.avgRoofReplacementCost)} in {state.name}. If your roof is 15+ years old, bundling it with
              solar can avoid paying to remove and reinstall panels later.
            </p>
          </div>
        </div>
      </section>

      {/* Rate comparison */}
      <section aria-labelledby="rates-heading" className="mt-16">
        <h2 id="rates-heading" className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          {state.name} electricity rates vs. the national average
        </h2>
        <p className="mt-2 max-w-3xl text-slate-600">
          {state.name} residential electricity averages {formatRate(state.electricityRate)}, {diffText} (
          {formatRate(NATIONAL_AVG_ELECTRICITY_RATE)}). That ranks #{rank} of 50 states from highest to lowest. The
          higher your rate, the more each solar kWh is worth.
        </p>
        <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
          <div>
            <div className="mb-1 flex justify-between text-sm">
              <span className="font-medium text-navy">{state.name}</span>
              <span className="text-slate-600">{formatRate(state.electricityRate)}</span>
            </div>
            <div className="h-3 rounded-full bg-slate-100" role="img" aria-label={`${state.name} rate bar`}>
              <div className="h-3 rounded-full bg-savings" style={{ width: `${stateBar}%` }} />
            </div>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-sm">
              <span className="font-medium text-navy">50-state average</span>
              <span className="text-slate-600">{formatRate(NATIONAL_AVG_ELECTRICITY_RATE)}</span>
            </div>
            <div className="h-3 rounded-full bg-slate-100" role="img" aria-label="50-state average rate bar">
              <div className="h-3 rounded-full bg-navy" style={{ width: `${nationalBar}%` }} />
            </div>
          </div>
        </div>
      </section>

      {/* Example estimates */}
      <section aria-labelledby="examples-heading" className="mt-16">
        <h2 id="examples-heading" className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          Example solar estimates for {state.name}
        </h2>
        <p className="mt-2 max-w-3xl text-slate-600">
          Sample results for full-sun roofs with no roof replacement. Use the calculator above for your own numbers.
        </p>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Monthly bill</th>
                <th scope="col" className="px-4 py-3 font-medium">System size</th>
                <th scope="col" className="px-4 py-3 font-medium">Net cost</th>
                <th scope="col" className="px-4 py-3 font-medium">Payback</th>
                <th scope="col" className="px-4 py-3 font-medium">25-year savings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(({ bill, r }) => (
                <tr key={bill}>
                  <th scope="row" className="px-4 py-3 font-semibold text-navy">{formatUSD(bill)}</th>
                  <td className="px-4 py-3">{r.recommendedSystemKw.toFixed(1)} kW</td>
                  <td className="px-4 py-3">{formatUSD(r.netCost)}</td>
                  <td className="px-4 py-3">{r.paybackYears.toFixed(1)} yrs</td>
                  <td className={`px-4 py-3 font-semibold ${r.twentyFiveYearSavings >= 0 ? "text-savings" : "text-rose-600"}`}>
                    {r.twentyFiveYearSavings >= 0 ? "" : "−"}
                    {formatUSD(Math.abs(r.twentyFiveYearSavings))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          Educational estimates only. See the{" "}
          <Link href="/disclaimer" className="underline hover:text-slate-600">
            disclaimer
          </Link>
          .
        </p>
      </section>

      <div className="mt-16">
        <StateDirectory
          currentSlug={state.slug}
          heading="Explore other states"
          description="Compare solar costs, incentives and electricity rates across the country."
        />
      </div>
    </div>
  );
}
