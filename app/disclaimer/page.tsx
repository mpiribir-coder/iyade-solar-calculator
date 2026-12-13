import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout from "../../components/LegalLayout";
import { federalCreditSummary } from "../../utils/copy";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "Iyade calculator results are educational estimates that vary by roof pitch, utility and local rules. Read the full disclaimer.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <LegalLayout
      title="Disclaimer"
      intro="The solar and roof calculators on Iyade are for educational purposes only. Please read how our estimates work and what they cannot tell you."
    >
      <h2>Estimates, not quotes</h2>
      <p>
        Every number on this Site, including system size, panel count, gross cost, net cost, incentives, payback period
        and 25-year savings, is an <strong>educational estimate</strong>. It is not a quote, a proposal, a guarantee of
        savings or performance, or an offer to sell or install anything. Only a written quote from a licensed installer
        who has assessed your home can give you real pricing.
      </p>

      <h2>Why your results will differ</h2>
      <p>Our calculators use state-level averages and simplified assumptions. Real-world results vary with:</p>
      <ul>
        <li>
          <strong>Roof pitch, direction and condition:</strong> south-facing, well-pitched roofs produce more power;
          complex or aging roofs can raise cost.
        </li>
        <li>
          <strong>Shading and weather:</strong> trees, nearby buildings, snow and local climate change real production.
        </li>
        <li>
          <strong>Utility rates and rate plans:</strong> time-of-use pricing, fixed fees, demand charges, tiered rates and
          rate increases differ by utility, even within one state.
        </li>
        <li>
          <strong>Net metering and export rules:</strong> how your utility credits excess power can change at any time.
        </li>
        <li>
          <strong>Equipment, labor and permitting:</strong> panel brand, inverter or battery choices, local labor costs,
          permit fees and interconnection requirements.
        </li>
        <li>
          <strong>Financing:</strong> loan interest, dealer fees, leases and PPAs are not included unless stated.
        </li>
        <li>
          <strong>Your household:</strong> usage changes (electric vehicles, heat pumps, remodels) affect the right
          system size and savings.
        </li>
      </ul>

      <h2>Assumptions we make</h2>
      <ul>
        <li>System output uses 80% efficiency and your state&apos;s average peak sun hours.</li>
        <li>The system is assumed to offset 90% of your electric bill.</li>
        <li>
          25-year savings apply a simple 3% adjustment for rising utility rates and do not model panel degradation,
          maintenance, inverter replacement or changes in rate structures.
        </li>
        <li>Panel count assumes 400-watt panels.</li>
        <li>
          Roof replacement costs are state averages for a standard 2,000 sq ft home with asphalt shingles and will vary
          with roof size, pitch, materials and local labor.
        </li>
      </ul>

      <h2>Incentives and taxes</h2>
      <p>{federalCreditSummary()}</p>
      <p>
        State and local incentives change frequently and may be capped, limited by funding or restricted by income or
        ownership. Whether you can use a tax credit depends on your personal tax situation. Iyade does not provide tax,
        legal or financial advice. Consult a qualified tax professional and verify programs with the program
        administrator or an installer before making decisions.
      </p>

      <h2>No professional relationship</h2>
      <p>
        Using the Site does not create an advisory, fiduciary, installer-customer or other professional relationship
        between you and Iyade. Installers you may be connected with are independent businesses, and Iyade is not
        responsible for their quotes, work or conduct.
      </p>

      <h2>Questions</h2>
      <p>
        See our <Link href="/terms-of-use">Terms of Use</Link> and <Link href="/privacy-policy">Privacy Policy</Link>, or{" "}
        <Link href="/contact">contact us</Link>.
      </p>
    </LegalLayout>
  );
}
