import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout from "../../components/LegalLayout";
import { SUPPORT_EMAIL } from "../../utils/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms that govern your use of the Iyade solar and roof ROI calculators and quote request services.",
  alternates: { canonical: "/terms-of-use" },
};

// NOTE: General-purpose template. Have an attorney review it (especially the
// governing law, limitation of liability and dispute clauses) before launch.

export default function TermsOfUsePage() {
  return (
    <LegalLayout
      title="Terms of Use"
      intro="Please read these Terms of Use carefully. By using iyade.com (the “Site”), you agree to them."
    >
      <h2>1. About Iyade</h2>
      <p>
        Iyade provides free educational calculators and a way to request quotes from independent, licensed solar and
        roofing installers. Iyade is not a solar installer, roofing contractor, lender, broker, or tax, legal or
        financial advisor, and does not perform or guarantee any installation, financing or service.
      </p>

      <h2>2. Estimates are educational</h2>
      <p>
        Results shown by the calculators are estimates based on state-level averages and simplified assumptions. They are
        not quotes, offers or guarantees. Actual costs, production, incentives, savings and payback depend on factors
        such as roof pitch and orientation, shading, equipment, utility rate plans, permitting, financing and the law at
        the time of installation. See our <Link href="/disclaimer">Disclaimer</Link>.
      </p>

      <h2>3. Eligibility and your responsibilities</h2>
      <ul>
        <li>You must be at least 18 years old and a US resident or homeowner to request quotes.</li>
        <li>You agree to provide accurate information and to use the Site only for lawful, personal purposes.</li>
        <li>
          You will not scrape, copy at scale, interfere with, or attempt to gain unauthorized access to the Site, or use
          it to submit false or someone else&apos;s information.
        </li>
      </ul>

      <h2>4. Quote requests and installer partners</h2>
      <p>
        When you submit the quote form, you authorize us to share your information with installer partners as described
        in our <Link href="/privacy-policy">Privacy Policy</Link> and the consent language shown on the form. Installers
        are independent businesses. Any agreement, price, warranty or service is solely between you and the installer.
        Iyade does not endorse any installer and is not responsible for their work, statements or conduct. Please verify
        licenses, insurance and references yourself, and review any contract carefully before signing.
      </p>

      <h2>5. Communications consent</h2>
      <p>
        Consenting to calls, texts or email is optional and is not required to use the calculators or to purchase any
        product or service. You may revoke consent at any time by replying STOP to any text message or by emailing{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>

      <h2>6. Intellectual property</h2>
      <p>
        The Site, its text, design, data compilations and software are owned by Iyade or its licensors and protected by
        intellectual property laws. You may use the Site for personal, non-commercial purposes. You may not reproduce or
        redistribute it commercially without written permission.
      </p>

      <h2>7. Third-party links and content</h2>
      <p>
        The Site may link to third-party websites or display third-party information. We do not control or endorse them
        and are not responsible for their content or practices.
      </p>

      <h2>8. Disclaimer of warranties</h2>
      <p>
        The Site and all content are provided “as is” and “as available” without warranties of any kind, express or
        implied, including accuracy, completeness, fitness for a particular purpose and non-infringement. We do not
        warrant that the Site will be uninterrupted or error-free.
      </p>

      <h2>9. Limitation of liability</h2>
      <p>
        To the fullest extent permitted by law, Iyade and its owners, employees and partners will not be liable for any
        indirect, incidental, special, consequential or punitive damages, or for lost savings, profits or data, arising
        from your use of the Site, your reliance on estimates, or your dealings with any installer. Our total liability
        for any claim relating to the Site will not exceed one hundred US dollars ($100). Some jurisdictions do not allow
        certain limitations, so some of these may not apply to you.
      </p>

      <h2>10. Indemnification</h2>
      <p>
        You agree to indemnify and hold Iyade harmless from claims, losses and expenses (including reasonable legal
        fees) arising from your violation of these Terms or misuse of the Site, to the extent permitted by law.
      </p>

      <h2>11. Governing law</h2>
      <p>
        These Terms are governed by United States federal law and the laws of the state in which Iyade is organized,
        without regard to conflict-of-law rules. Any dispute will be brought in the courts located in that state, unless
        applicable law gives you the right to bring a claim elsewhere.
      </p>

      <h2>12. Changes and termination</h2>
      <p>
        We may update the Site or these Terms at any time. Continued use after changes means you accept the updated
        Terms. We may suspend or end access to the Site for anyone who violates these Terms.
      </p>

      <h2>13. Contact</h2>
      <p>
        Questions? Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> or visit our{" "}
        <Link href="/contact">contact page</Link>.
      </p>
    </LegalLayout>
  );
}
