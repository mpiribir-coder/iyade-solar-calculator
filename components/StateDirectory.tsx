import Link from "next/link";
import { STATES } from "../data/statesData";

interface Props {
  /** Highlights the current state when used on a state page. */
  currentSlug?: string;
  heading?: string;
  description?: string;
}

export default function StateDirectory({
  currentSlug,
  heading = "Solar Calculator by State",
  description = "Pick your state to see local electricity rates, sun hours, incentives and a pre-loaded estimate.",
}: Props) {
  return (
    <section id="states" aria-labelledby="states-heading" className="scroll-mt-24">
      <h2 id="states-heading" className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        {heading}
      </h2>
      <p className="mt-2 max-w-2xl text-slate-600">{description}</p>

      <ul className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {STATES.map((s) => {
          const current = s.slug === currentSlug;
          return (
            <li key={s.code}>
              <Link
                href={`/solar-calculator/${s.slug}`}
                aria-current={current ? "page" : undefined}
                className={`group flex h-full items-center justify-between rounded-xl border px-3.5 py-3 text-sm transition ${
                  current
                    ? "border-savings bg-savings-50 text-savings-700"
                    : "border-slate-200 bg-white text-slate-700 hover:border-savings hover:shadow-card"
                }`}
              >
                <span className="font-medium group-hover:text-navy">{s.name}</span>
                <span className="ml-2 shrink-0 text-xs text-slate-400">
                  ${s.electricityRate.toFixed(2)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-slate-400">
        Numbers show the average residential electricity rate in $/kWh.
      </p>
    </section>
  );
}
