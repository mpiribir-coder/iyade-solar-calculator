"use client";

// components/LeadCaptureForm.tsx
// High-trust, 2-step quote request form with an explicit TCPA consent checkbox.
//
// HOW LEADS ARE DELIVERED
//  1. Set NEXT_PUBLIC_LEAD_ENDPOINT to a URL that accepts a JSON POST (your CRM,
//     a Zapier/Make webhook, a serverless function, etc.), OR
//  2. Paste a Modernise / Profitise / QuinStreet embed into the
//     CPL_AFFILIATE_WIDGET_SLOT container below.
// With no endpoint configured the form runs in demo mode: it shows the
// confirmation screen but sends NOTHING anywhere. Do not launch in demo mode.
//
// LEGAL: the consent wording below is a commonly used TCPA-style template.
// Have your attorney / lead buyer review it, and consider adding a consent
// record service (e.g. TrustedForm or Jornaya) before you sell or route leads.

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { CheckIcon, ShieldCheckIcon } from "./Icons";
import { SUPPORT_EMAIL } from "../utils/site";

export interface LeadEstimate {
  systemKw: number;
  netCost: number;
  monthlyBill: number;
  roofIncluded: boolean;
}

interface Props {
  stateName: string;
  stateCode: string;
  /** ZIP typed in the calculator; used to pre-fill the address field. */
  zip: string;
  estimate: LeadEstimate;
}

const LEAD_ENDPOINT = process.env.NEXT_PUBLIC_LEAD_ENDPOINT ?? "";

export const TCPA_CONSENT_TEXT =
  "By checking this box and clicking \"Get My Free Quotes,\" I provide my express written consent for Iyade and its " +
  "network of licensed solar and roofing installer partners to contact me at the phone number and email address " +
  "provided, including by autodialed or prerecorded/artificial-voice calls and text messages (SMS/MMS), about solar " +
  "and roofing products and services, even if my number is listed on a state or national Do Not Call registry. I " +
  "understand that my consent is not a condition of purchasing any goods or services, that message frequency " +
  "varies, that message and data rates may apply, and that I may revoke consent at any time by replying STOP to any " +
  "text message or by emailing " +
  SUPPORT_EMAIL +
  ".";

type Field = "fullName" | "email" | "phone" | "address" | "consent";
type Errors = Partial<Record<Field, string>>;

function formatPhone(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  digits = digits.slice(0, 10);
  if (digits.length < 4) return digits;
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateStep1(fullName: string, email: string): Errors {
  const errors: Errors = {};
  if (!/\p{L}{2,}/u.test(fullName.trim())) errors.fullName = "Please enter your full name.";
  if (!EMAIL_RE.test(email.trim())) errors.email = "Please enter a valid email address.";
  return errors;
}

function validateStep2(phone: string, address: string, consent: boolean): Errors {
  const errors: Errors = {};
  if (phone.replace(/\D/g, "").length !== 10) errors.phone = "Please enter a valid 10-digit US phone number.";
  const a = address.trim();
  if (!(/^\d{5}$/.test(a) || a.length >= 5)) errors.address = "Please enter your street address or 5-digit ZIP.";
  if (!consent) errors.consent = "Please check the box to agree to be contacted so we can send your quotes.";
  return errors;
}

async function submitLead(payload: Record<string, unknown>): Promise<void> {
  if (!LEAD_ENDPOINT) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[Iyade] NEXT_PUBLIC_LEAD_ENDPOINT is not set — lead was NOT sent anywhere (demo mode).");
    }
    return;
  }
  const res = await fetch(LEAD_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Lead endpoint responded with ${res.status}`);
}

export default function LeadCaptureForm({ stateName, stateCode, zip, estimate }: Props) {
  const [step, setStep] = useState<1 | 2>(1);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState<string | null>(null); // null = not edited yet → mirror ZIP
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const addressValue = address ?? zip;

  function goToStep2(e: FormEvent) {
    e.preventDefault();
    const errs = validateStep1(fullName, email);
    setErrors(errs);
    if (Object.keys(errs).length === 0) setStep(2);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const errs = validateStep2(phone, addressValue, consent);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    // Bots fill hidden fields; humans never see this one. Pretend success.
    if (honeypot) {
      setSubmitted(true);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      await submitLead({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.replace(/\D/g, ""),
        addressOrZip: addressValue.trim(),
        state: stateCode,
        estimate,
        consent: {
          given: true,
          text: TCPA_CONSENT_TEXT,
          timestamp: new Date().toISOString(),
          pageUrl: typeof window !== "undefined" ? window.location.href : "",
        },
        source: "iyade.com",
      });
      setSubmitted(true);
    } catch {
      setSubmitError("We couldn't send your request just now. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const firstName = fullName.trim().split(/\s+/)[0] ?? "";

  const inputClass = (hasError: boolean) =>
    `mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
      hasError
        ? "border-rose-400 focus:ring-rose-300"
        : "border-slate-300 focus:border-savings focus:ring-savings/30"
    }`;

  return (
    <section
      id="get-quotes"
      aria-labelledby="quotes-heading"
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card"
    >
      <div className="bg-navy px-5 py-6 sm:px-8 sm:py-8">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <ShieldCheckIcon className="h-4 w-4" />
          Free · No obligation · Licensed installers
        </p>
        <h2
          id="quotes-heading"
          className="mt-3 text-2xl font-bold leading-snug tracking-tight text-white sm:text-3xl"
        >
          Compare Free, No-Obligation Quotes from Licensed {stateName} Solar &amp; Roof Installers
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
          Your estimate: about {estimate.systemKw.toFixed(1)} kW system
          {estimate.roofIncluded ? " with a new roof" : ""}. Get real prices for your home in under a minute.
        </p>
      </div>

      <div className="px-5 py-6 sm:px-8 sm:py-8">
        {submitted ? (
          <div role="status" className="py-6 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-savings-50 text-savings">
              <CheckIcon className="h-7 w-7" />
            </span>
            <h3 className="mt-4 text-xl font-bold text-navy">
              {firstName ? `You're all set, ${firstName}!` : "You're all set!"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-slate-600">
              We received your request for free solar &amp; roof quotes in {stateName}. Watch for a call, text or email
              from a licensed installer partner. You can opt out at any time by replying STOP to any text.
            </p>
          </div>
        ) : (
          <>
            {/* Progress */}
            <div className="mb-6" aria-label={`Step ${step} of 2`}>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Step {step} of 2</span>
                <span>{step === 1 ? "About you" : "Contact & address"}</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <div className="h-1.5 rounded-full bg-savings" />
                <div className={`h-1.5 rounded-full ${step === 2 ? "bg-savings" : "bg-slate-200"}`} />
              </div>
            </div>

            {step === 1 ? (
              <form onSubmit={goToStep2} noValidate className="space-y-4">
                <div>
                  <label htmlFor="lead-name" className="text-sm font-medium text-slate-700">
                    Full name
                  </label>
                  <input
                    id="lead-name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? "lead-name-err" : undefined}
                    className={inputClass(Boolean(errors.fullName))}
                    placeholder="Jane Smith"
                  />
                  {errors.fullName && (
                    <p id="lead-name-err" className="mt-1 text-sm text-rose-600">
                      {errors.fullName}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="lead-email" className="text-sm font-medium text-slate-700">
                    Email
                  </label>
                  <input
                    id="lead-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "lead-email-err" : undefined}
                    className={inputClass(Boolean(errors.email))}
                    placeholder="jane@example.com"
                  />
                  {errors.email && (
                    <p id="lead-email-err" className="mt-1 text-sm text-rose-600">
                      {errors.email}
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-savings px-5 py-3.5 text-base font-semibold text-white transition hover:bg-savings-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-savings focus-visible:ring-offset-2"
                >
                  Continue
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label htmlFor="lead-phone" className="text-sm font-medium text-slate-700">
                    Phone number
                  </label>
                  <input
                    id="lead-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    value={phone}
                    onChange={(e) => setPhone(formatPhone(e.target.value))}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "lead-phone-err" : undefined}
                    className={inputClass(Boolean(errors.phone))}
                    placeholder="(555) 555-5555"
                  />
                  {errors.phone && (
                    <p id="lead-phone-err" className="mt-1 text-sm text-rose-600">
                      {errors.phone}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="lead-address" className="text-sm font-medium text-slate-700">
                    Street address or ZIP
                  </label>
                  <input
                    id="lead-address"
                    type="text"
                    autoComplete="street-address"
                    value={addressValue}
                    onChange={(e) => setAddress(e.target.value)}
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={errors.address ? "lead-address-err" : undefined}
                    className={inputClass(Boolean(errors.address))}
                    placeholder="123 Main St or 78701"
                  />
                  {errors.address && (
                    <p id="lead-address-err" className="mt-1 text-sm text-rose-600">
                      {errors.address}
                    </p>
                  )}
                </div>

                {/* Honeypot — hidden from people, bots tend to fill it */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label>
                    Website
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-savings px-5 py-3.5 text-base font-semibold text-white transition hover:bg-savings-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-savings focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {submitting ? "Sending…" : "Get My Free Quotes"}
                </button>

                {submitError && (
                  <p role="alert" className="text-sm text-rose-600">
                    {submitError}
                  </p>
                )}

                {/* TCPA consent — unchecked by default, directly under the submit button */}
                <div className="rounded-xl bg-slate-50 p-4">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      id="lead-consent"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby="lead-tcpa"
                      className="mt-1 h-5 w-5 shrink-0 rounded border-slate-300 accent-savings"
                    />
                    <span id="lead-tcpa" className="text-xs leading-relaxed text-slate-600">
                      {TCPA_CONSENT_TEXT} See our{" "}
                      <Link href="/privacy-policy" className="underline hover:text-navy">
                        Privacy Policy
                      </Link>{" "}
                      and{" "}
                      <Link href="/terms-of-use" className="underline hover:text-navy">
                        Terms of Use
                      </Link>
                      .
                    </span>
                  </label>
                  {errors.consent && (
                    <p role="alert" className="mt-2 text-sm text-rose-600">
                      {errors.consent}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setErrors({});
                    setStep(1);
                  }}
                  className="text-sm font-medium text-slate-500 hover:text-navy"
                >
                  ← Back
                </button>
              </form>
            )}
          </>
        )}

        {/*
          CPL_AFFILIATE_WIDGET_SLOT
          -------------------------------------------------------------------
          Paste your Modernise / Profitise / QuinStreet embed inside the div
          below (and hide the built-in form above if the widget replaces it).
            • <iframe>: paste as JSX (class → className, frameborder → frameBorder).
            • <script>: use next/script, e.g.
                import Script from "next/script";
                <Script src="https://partner.example/widget.js" strategy="afterInteractive" />
              and keep the widget's mount <div id="..."> inside this container.
        */}
        <div id="cpl-affiliate-widget-slot" data-slot="cpl-affiliate-widget" className="mt-0" />
      </div>
    </section>
  );
}
