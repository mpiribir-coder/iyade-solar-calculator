import { ChevronDownIcon } from "./Icons";
import { federalCreditSummary } from "../utils/copy";

export interface FaqItem {
  q: string;
  a: string;
}

export function getFaqItems(): FaqItem[] {
  return [
    {
      q: "How accurate is the Iyade solar calculator?",
      a: "It is an educational estimate built from state-level averages for electricity rates, sun hours, installation cost and incentives. Your real numbers depend on roof pitch and orientation, shading, equipment, your utility's rate plan and local permitting costs. Treat the results as a starting point and compare written quotes from licensed installers.",
    },
    {
      q: "How is my system size calculated?",
      a: "We divide your monthly bill by your state's average electricity rate to estimate monthly kWh. Then we divide by 30 days × your state's peak sun hours × 0.80 system efficiency × your shading factor. The result is clamped between 3 kW and 25 kW and rounded to one decimal.",
    },
    {
      q: "Is there a federal solar tax credit?",
      a: federalCreditSummary(),
    },
    {
      q: "Should I replace my roof before going solar?",
      a: "If your roof is near the end of its life, replacing it before or together with the solar installation is usually cheaper than removing and reinstalling panels later, which can add thousands of dollars. Choose \"Needs Replacement\" in the calculator to see a bundled estimate, and ask installers whether they offer combined solar and roof financing.",
    },
    {
      q: "What is net metering and why does it matter?",
      a: "Net metering decides how your utility credits the extra power your panels send to the grid. Full retail credit shortens payback, while avoided-cost or time-based credits lengthen it. Policies vary by state and often by utility, so each state page explains the local setup.",
    },
    {
      q: "How is the payback period calculated?",
      a: "Payback is your net cost (after incentives, plus the roof if bundled) divided by estimated annual savings, which assume the system offsets 90% of your electric bill. The 25-year figure multiplies annual savings by 25 and by 1.03 to reflect rising utility rates, then subtracts your net cost.",
    },
    {
      q: "Are the quotes really free, and am I obligated to buy?",
      a: "Requesting quotes is free and comes with no obligation to purchase. Consent to be contacted is not a condition of buying any product or service, and you can opt out at any time.",
    },
  ];
}

export default function FAQ() {
  const items = getFaqItems();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };

  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-24">
      <h2 id="faq-heading" className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        Frequently Asked Questions
      </h2>

      <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-card">
        {items.map((item) => (
          <details key={item.q} className="group px-5 py-4 sm:px-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-semibold text-navy [&::-webkit-details-marker]:hidden">
              {item.q}
              <ChevronDownIcon className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-3 leading-relaxed text-slate-600">{item.a}</p>
          </details>
        ))}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </section>
  );
}
