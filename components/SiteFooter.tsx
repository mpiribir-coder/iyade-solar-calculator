import Link from "next/link";
import { getStateByCode } from "../data/statesData";
import { SUPPORT_EMAIL } from "../utils/site";

const POPULAR = ["TX", "CA", "FL", "AZ", "NY", "NC"]
  .map((c) => getStateByCode(c))
  .filter((s): s is NonNullable<typeof s> => Boolean(s));

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-slate-200 bg-navy text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="text-xl font-bold text-white">Iyade</p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              Free, independent solar and roof ROI calculators for homeowners in
              all 50 states. Understand your numbers first, then compare quotes
              from licensed local installers.
            </p>
          </div>

          <nav aria-label="Popular states">
            <p className="text-sm font-semibold text-white">Popular states</p>
            <ul className="mt-3 space-y-2 text-sm">
              {POPULAR.map((s) => (
                <li key={s.code}>
                  <Link
                    href={`/solar-calculator/${s.slug}`}
                    className="text-slate-400 hover:text-white"
                  >
                    {s.name} solar calculator
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company and legal">
            <p className="text-sm font-semibold text-white">Company</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/privacy-policy" className="text-slate-400 hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-use" className="text-slate-400 hover:text-white">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="text-slate-400 hover:text-white">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-400 hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="text-slate-400 hover:text-white"
                >
                  {SUPPORT_EMAIL}
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs leading-relaxed text-slate-400">
          <p>
            Iyade is an informational website. It is not a solar installer,
            roofing contractor, lender, or tax, legal or financial advisor.
            Savings, costs, incentives and payback periods shown are educational
            estimates based on state averages and vary with your roof pitch,
            orientation, shading, utility rate plan and local rules. Actual
            results will differ. See our{" "}
            <Link href="/disclaimer" className="underline hover:text-white">
              full disclaimer
            </Link>
            .
          </p>
          <p className="mt-3">© {year} Iyade. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
