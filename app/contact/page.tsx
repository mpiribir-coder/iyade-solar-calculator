import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout from "../../components/LegalLayout";
import { PRIVACY_EMAIL, SUPPORT_EMAIL } from "../../utils/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Iyade with questions about the solar and roof calculators, privacy requests or opting out of messages.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <LegalLayout
      title="Contact Iyade"
      showUpdated={false}
      intro="Have a question about the calculators, a correction to suggest, or a request about your information? We read every message."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <h2 className="!mt-0 !text-lg">General support</h2>
          <p className="!mb-3 text-sm">Questions, feedback, data corrections or partnership inquiries.</p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="text-base">
            {SUPPORT_EMAIL}
          </a>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <h2 className="!mt-0 !text-lg">Privacy requests</h2>
          <p className="!mb-3 text-sm">Access, delete or opt out of the sale or sharing of your information.</p>
          <a href={`mailto:${PRIVACY_EMAIL}`} className="text-base">
            {PRIVACY_EMAIL}
          </a>
        </div>
      </div>

      <h2>Stop calls or texts</h2>
      <p>
        Reply <strong>STOP</strong> to any text message to opt out, or email{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with your name and phone number and we will process your
        request and notify our installer partners.
      </p>

      <h2>Before you write</h2>
      <ul>
        <li>
          Iyade is an informational website and does not install solar panels or roofs. For questions about a specific
          quote or installation, please contact that installer directly.
        </li>
        <li>
          Never email passwords, Social Security numbers or full financial account details.
        </li>
        <li>
          We aim to reply within two business days. Please include your state and ZIP code if you are writing about an
          estimate.
        </li>
      </ul>

      <p>
        See also our <Link href="/privacy-policy">Privacy Policy</Link>, <Link href="/terms-of-use">Terms of Use</Link>{" "}
        and <Link href="/disclaimer">Disclaimer</Link>.
      </p>
    </LegalLayout>
  );
}
