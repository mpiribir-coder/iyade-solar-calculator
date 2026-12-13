import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout from "../../components/LegalLayout";
import { PRIVACY_EMAIL, SUPPORT_EMAIL } from "../../utils/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Iyade collects, uses and shares information when you use our solar and roof ROI calculators or request installer quotes.",
  alternates: { canonical: "/privacy-policy" },
};

// NOTE: This is a general-purpose template written for a lead-generation site.
// Have a qualified attorney review it before launch, especially the sections on
// sharing with installer partners, state privacy rights and communications consent.

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      intro="This Privacy Policy explains what information Iyade (“Iyade,” “we,” “us”) collects through iyade.com, how we use it, and the choices you have."
    >
      <h2>1. Information we collect</h2>
      <h3>Information you give us</h3>
      <ul>
        <li>
          <strong>Calculator inputs:</strong> ZIP code, state, average monthly electric bill, roof condition and shading
          level. These are processed in your browser to show your estimate.
        </li>
        <li>
          <strong>Quote request details:</strong> if you submit the quote form, your full name, email address, phone
          number, street address or ZIP code, and a summary of your estimate (such as system size and estimated cost).
        </li>
        <li>
          <strong>Messages:</strong> anything you send us by email.
        </li>
      </ul>
      <h3>Information collected automatically</h3>
      <ul>
        <li>
          Device and usage data such as IP address, browser type, pages viewed, referring page and approximate location,
          collected through server logs, cookies and similar technologies.
        </li>
        <li>
          A record of your communications consent, including the date, time, page URL and the consent language you
          agreed to.
        </li>
      </ul>

      <h2>2. How we use information</h2>
      <ul>
        <li>To operate the calculators and show your estimates.</li>
        <li>To connect you with licensed solar and roofing installer partners when you request quotes.</li>
        <li>To contact you about your request, including by phone, text message and email where you have consented.</li>
        <li>To maintain security, prevent fraud and spam, and keep records of consent.</li>
        <li>To analyze and improve the site, and to comply with legal obligations.</li>
      </ul>

      <h2>3. How we share information</h2>
      <p>
        If you submit a quote request, we share your contact details and project information with installer partners and
        lead-delivery service providers so they can contact you about solar and roofing services. We also share
        information with vendors that help us run the site (such as hosting, analytics and communications providers)
        under appropriate confidentiality obligations, and when required by law or to protect rights and safety. We do
        not share the calculator inputs of visitors who do not submit the quote form.
      </p>
      <p>
        Depending on where you live, sharing your information with installer partners for their marketing may be
        considered a “sale” or “sharing” under state privacy laws. See Section 6 for how to opt out.
      </p>

      <h2>4. Calls, texts and email</h2>
      <p>
        If you check the consent box on the quote form, you agree that Iyade and its installer partners may contact you
        by autodialed or prerecorded calls, text messages and email about solar and roofing services, even if your number
        is on a Do Not Call registry. Consent is not a condition of purchasing anything. Message frequency varies and
        message and data rates may apply. You can revoke consent at any time by replying STOP to any text message or by
        emailing <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. Installer partners may also have their own
        opt-out processes.
      </p>

      <h2>5. Cookies and analytics</h2>
      <p>
        We use cookies and similar technologies to keep the site working, measure traffic and understand how
        visitors use our pages. You can control cookies through your browser settings. If your browser sends a Global
        Privacy Control signal, we treat it as an opt-out of sale or sharing where required by law.
      </p>

      <h2>6. Your choices and rights</h2>
      <p>
        Depending on your state of residence (for example California, Colorado, Connecticut, Virginia, Texas and others),
        you may have the right to know what personal information we hold about you, access or delete it, correct it, opt
        out of its sale or sharing, and not be discriminated against for exercising these rights. To make a request,
        email <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a> with the subject line “Privacy Request” and, to opt
        out of sale or sharing, the subject line “Do Not Sell or Share My Personal Information.” We may need to verify
        your identity before acting on a request, and you may use an authorized agent where the law allows.
      </p>

      <h2>7. Data retention and security</h2>
      <p>
        We keep personal information only as long as needed for the purposes above and to meet legal, tax and
        record-keeping requirements, including consent records. We use reasonable administrative, technical and physical
        safeguards, but no method of transmission or storage is completely secure.
      </p>

      <h2>8. Children</h2>
      <p>
        Iyade is intended for adults who own or manage a home. We do not knowingly collect personal information from
        anyone under 18. If you believe a minor has given us information, contact us and we will delete it.
      </p>

      <h2>9. Third-party sites</h2>
      <p>
        Our site may link to installers, government resources and other third-party websites. We are not responsible for
        their privacy practices, so review their policies before sharing information.
      </p>

      <h2>10. Changes to this policy</h2>
      <p>
        We may update this policy from time to time. The “Last updated” date above shows when it last changed, and
        material changes will be posted on this page.
      </p>

      <h2>11. Contact us</h2>
      <p>
        Questions about this policy? Email <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a> or visit our{" "}
        <Link href="/contact">contact page</Link>. Please also review our <Link href="/terms-of-use">Terms of Use</Link>{" "}
        and <Link href="/disclaimer">Disclaimer</Link>.
      </p>
    </LegalLayout>
  );
}
