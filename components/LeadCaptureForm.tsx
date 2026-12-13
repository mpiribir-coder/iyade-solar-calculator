"use client";

import { useId, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { SUPPORT_EMAIL } from "../utils/site";

const WEB3FORMS_ACCESS_KEY = "bf16e52b-147c-4a94-a2ca-6fbd4d2a1faf";
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const DEFAULT_TOOL_LABEL = "Solar & Roof";
const DEFAULT_SUBMIT_TEXT = "Get My Free Quote";

export interface LeadEstimate {
  systemKw?: number;
  netCost?: number;
  monthlyBill?: number;
  roofIncluded?: boolean;
}

export interface LeadCaptureFormProps {
  stateName: string;
  stateCode: string;
  zip: string;
  estimate: LeadEstimate;
  toolLabel?: string;
  badgeText?: string;
  headingText?: string;
  summaryText?: string;
  submitButtonText?: string;
  extraLeadData?: Record<string, unknown>;
}

type FieldName = "fullName" | "email" | "phone" | "addressOrZip" | "consent";
type FieldErrors = Partial<Record<FieldName, string>>;
type SubmitStatus = "idle" | "submitting" | "success" | "error";
type PayloadValue = string | number | boolean;
type PayloadRecord = Record<string, PayloadValue>;

interface ValidationInput {
  fullName: string;
  email: string;
  phone: string;
  addressOrZip: string;
  consent: boolean;
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function pickText(value: string | undefined, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function formatPhone(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("1")) {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 10);
  if (digits.length === 0) return "";
  if (digits.length < 4) return `(${digits}`;
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function countDigits(value: string): number {
  return value.replace(/\D/g, "").length;
}

function validate(input: ValidationInput): FieldErrors {
  const errors: FieldErrors = {};

  const name = input.fullName.trim();
  if (name.length < 2 || !/[A-Za-zÀ-ɏ]/.test(name)) {
    errors.fullName = "Please enter your full name.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (countDigits(input.phone) !== 10) {
    errors.phone = "Please enter a valid 10-digit US phone number.";
  }

  if (input.addressOrZip.trim().length < 5) {
    errors.addressOrZip = "Please enter your property address or ZIP code.";
  }

  if (!input.consent) {
    errors.consent = "Please agree to be contacted so we can send your quotes.";
  }

  return errors;
}

function sanitizeExtraLeadData(
  data: Record<string, unknown> | undefined,
): PayloadRecord {
  const result: PayloadRecord = {};
  if (!data) return result;

  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) continue;

    if (typeof value === "string" || typeof value === "boolean") {
      result[key] = value;
    } else if (typeof value === "number") {
      if (Number.isFinite(value)) result[key] = value;
    } else if (typeof value === "bigint") {
      result[key] = value.toString();
    } else if (value instanceof Date) {
      if (!Number.isNaN(value.getTime())) result[key] = value.toISOString();
    } else if (typeof value === "object") {
      try {
        result[key] = JSON.stringify(value);
      } catch {
        // Skip values that cannot be serialised (e.g. circular references).
      }
    }
  }

  return result;
}

function buildDefaultSummary(estimate: LeadEstimate, stateName: string): string {
  const parts: string[] = [];
  if (typeof estimate.systemKw === "number" && estimate.systemKw > 0) {
    parts.push(`${estimate.systemKw} kW system`);
  }
  if (typeof estimate.netCost === "number" && estimate.netCost > 0) {
    parts.push(`${currencyFormatter.format(estimate.netCost)} estimated net cost`);
  }
  if (typeof estimate.monthlyBill === "number" && estimate.monthlyBill > 0) {
    parts.push(`${currencyFormatter.format(estimate.monthlyBill)}/mo current bill`);
  }
  return parts.length > 0 ? parts.join(" · ") : `Your personalized estimate for ${stateName}`;
}

function isSuccessResponse(value: unknown): boolean {
  if (typeof value !== "object" || value === null) return false;
  return (value as { success?: unknown }).success === true;
}

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  type?: "text" | "email" | "tel";
  inputMode?: "text" | "email" | "tel" | "numeric";
  autoComplete?: string;
  placeholder?: string;
  error?: string;
}

function TextField({
  id,
  label,
  value,
  onChange,
  type = "text",
  inputMode = "text",
  autoComplete,
  placeholder,
  error,
}: TextFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] shadow-sm outline-none transition placeholder:text-slate-400 focus:ring-2 ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-red-200"
            : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-200"
        }`}
      />
      {error ? (
        <p id={errorId} className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function LeadCaptureForm({
  stateName,
  stateCode,
  zip,
  estimate,
  toolLabel,
  badgeText,
  headingText,
  summaryText,
  submitButtonText,
  extraLeadData,
}: LeadCaptureFormProps) {
  const baseId = useId();

  const resolvedToolLabel = pickText(toolLabel, DEFAULT_TOOL_LABEL);
  const resolvedBadge = pickText(badgeText, `Free ${resolvedToolLabel} Quote`);
  const resolvedHeading = pickText(
    headingText,
    `Get your free ${resolvedToolLabel} quote in ${stateName}`,
  );
  const resolvedSummary = pickText(summaryText, buildDefaultSummary(estimate, stateName));
  const resolvedSubmitText = pickText(submitButtonText, DEFAULT_SUBMIT_TEXT);

  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [addressInput, setAddressInput] = useState<string | null>(null);
  const [consent, setConsent] = useState<boolean>(false);
  const [honeypot, setHoneypot] = useState<string>("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Until the visitor edits the field it simply follows the ZIP from the calculator.
  const addressOrZip = addressInput ?? zip;
  const isSubmitting = status === "submitting";

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = validate({ fullName, email, phone, addressOrZip, consent });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // Honeypot: real visitors never see or fill this field. Pretend success for bots.
    if (honeypot.trim().length > 0) {
      setStatus("success");
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    const corePayload = {
      fullName: fullName.trim(),
      email: email.trim(),
      phone,
      addressOrZip: addressOrZip.trim(),
      state: stateName,
      stateCode,
      systemKw: estimate.systemKw,
      netCost: estimate.netCost,
      monthlyBill: estimate.monthlyBill,
      roofIncluded: estimate.roofIncluded,
      consentGiven: true,
      consentTimestamp: new Date().toISOString(),
      pageUrl: window.location.href,
      source: "iyade.com",
      toolLabel: resolvedToolLabel,
    };

    // Core fields are spread last so extraLeadData can never overwrite consent,
    // contact or routing data.
    const body = {
      ...sanitizeExtraLeadData(extraLeadData),
      ...corePayload,
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: `Iyade ${resolvedToolLabel} Lead - ${stateCode}`,
      from_name: `Iyade ${resolvedToolLabel} Calculator`,
    };

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(body),
      });

      let result: unknown = null;
      try {
        result = await response.json();
      } catch {
        result = null;
      }

      if (response.ok && isSuccessResponse(result)) {
        setStatus("success");
      } else {
        setStatus("error");
        setErrorMessage(
          `We couldn't send your request. Please try again or email ${SUPPORT_EMAIL}.`,
        );
      }
    } catch {
      setStatus("error");
      setErrorMessage(
        `Network error. Please check your connection and try again, or email ${SUPPORT_EMAIL}.`,
      );
    }
  }

  if (status === "success") {
    const firstName = fullName.trim().split(/\s+/)[0] ?? "";
    return (
      <section
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center shadow-sm sm:p-8"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-[#0F172A]">
          {firstName ? `Thanks, ${firstName}!` : "Thank you!"} Your request is in.
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          We&apos;ll review your {resolvedToolLabel.toLowerCase()} details and follow up shortly
          with next steps. Questions? Email{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-semibold text-emerald-700 underline underline-offset-2"
          >
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
      </section>
    );
  }

  const ids = {
    fullName: `${baseId}-full-name`,
    email: `${baseId}-email`,
    phone: `${baseId}-phone`,
    address: `${baseId}-address`,
    consent: `${baseId}-consent`,
    consentError: `${baseId}-consent-error`,
    honeypot: `${baseId}-website`,
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700 ring-1 ring-inset ring-emerald-200">
        {resolvedBadge}
      </span>
      <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F172A]">
        {resolvedHeading}
      </h2>
      <p className="mt-3 rounded-lg bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
        {resolvedSummary}
      </p>

      <form onSubmit={(event) => void handleSubmit(event)} noValidate className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id={ids.fullName}
            label="Full name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            autoComplete="name"
            placeholder="Jane Smith"
            error={errors.fullName}
          />
          <TextField
            id={ids.email}
            label="Email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            placeholder="jane@example.com"
            error={errors.email}
          />
          <TextField
            id={ids.phone}
            label="Mobile phone"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(event) => setPhone(formatPhone(event.target.value))}
            autoComplete="tel-national"
            placeholder="(555) 123-4567"
            error={errors.phone}
          />
          <TextField
            id={ids.address}
            label="Property address or ZIP"
            value={addressOrZip}
            onChange={(event) => setAddressInput(event.target.value)}
            autoComplete="street-address"
            placeholder="123 Main St or 90210"
            error={errors.addressOrZip}
          />
        </div>

        {/* Honeypot field: hidden from people and assistive tech, tempting to bots. */}
        <div
          aria-hidden="true"
          className="absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
        >
          <label htmlFor={ids.honeypot}>Leave this field empty</label>
          <input
            id={ids.honeypot}
            type="text"
            name="botcheck"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </div>

        <div>
          <div className="flex items-start gap-3">
            <input
              id={ids.consent}
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={errors.consent ? ids.consentError : undefined}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <label htmlFor={ids.consent} className="text-xs leading-relaxed text-slate-600">
              By checking this box, I consent to be contacted by Iyade and its partner installers
              and contractors about my {resolvedToolLabel.toLowerCase()} request at the phone number
              and email I provided, including by autodialed calls, text messages, and prerecorded
              or artificial voice messages. Consent is not a condition of any purchase. Message and
              data rates may apply. Reply STOP to opt out of texts at any time, or email{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="font-medium text-emerald-700 underline underline-offset-2"
              >
                {SUPPORT_EMAIL}
              </a>
              .
            </label>
          </div>
          {errors.consent ? (
            <p id={ids.consentError} className="mt-1.5 text-xs font-medium text-red-600">
              {errors.consent}
            </p>
          ) : null}
        </div>

        {status === "error" && errorMessage ? (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-inset ring-red-200"
          >
            {errorMessage}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Sending..." : resolvedSubmitText}
        </button>
      </form>
    </section>
  );
}

export default LeadCaptureForm;
