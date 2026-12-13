"use client";

// components/SolarCalculator.tsx
// Interactive solar + roof ROI calculator. All math lives in utils/solarMath.ts.

import { useMemo, useState } from "react";
import Link from "next/link";
import { STATES, DEFAULT_STATE_CODE } from "../data/statesData";
import { lookupZip, resolveLocation, sanitizeZipInput } from "../utils/zipLookup";
import {
  DEFAULT_BILL,
  MAX_BILL,
  MIN_BILL,
  PANEL_WATTS,
  ROOF_OPTIONS,
  SHADING_OPTIONS,
  calculateSolar,
  clamp,
  formatPercent,
  formatRate,
  formatUSD,
} from "../utils/solarMath";
import type { RoofCondition, ShadingLevel } from "../utils/solarMath";
import LeadCaptureForm from "./LeadCaptureForm";
import { BoltIcon, CheckIcon, SunIcon } from "./Icons";

interface Props {
  /** State to pre-load (state pages pass theirs; the home page defaults to Texas). */
  initialStateCode?: string;
}

function splitLabel(label: string): [string, string] {
  const m = label.match(/^(.*?)\s*\((.*)\)$/);
  return m ? [m[1], m[2]] : [label, ""];
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-3 gap-2">
      {options.map((o) => {
        const [title, sub] = splitLabel(o.label);
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`rounded-xl border px-2 py-2.5 text-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-savings focus-visible:ring-offset-2 ${
              active
                ? "border-navy bg-navy text-white shadow-sm"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
            }`}
          >
            <span className="block text-[13px] font-semibold leading-tight">{title}</span>
            <span className={`mt-0.5 block text-xs ${active ? "text-slate-300" : "text-slate-500"}`}>
              {sub}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function SolarCalculator({ initialStateCode = DEFAULT_STATE_CODE }: Props) {
  const [zip, setZip] = useState("");
  const [stateCode, setStateCode] = useState(initialStateCode);
  const [bill, setBill] = useState(DEFAULT_BILL);
  const [billText, setBillText] = useState(String(DEFAULT_BILL));
  const [roof, setRoof] = useState<RoofCondition>("good");
  const [bundleRoof, setBundleRoof] = useState(true);
  const [shading, setShading] = useState<ShadingLevel>("full");

  // ZIP → state when it matches; otherwise the dropdown's state. Never errors.
  const location = useMemo(() => resolveLocation(zip, stateCode), [zip, stateCode]);
  const state = location.state;

  const roofIncluded = roof === "replace" && bundleRoof;

  const result = useMemo(
    () => calculateSolar({ state, monthlyBill: bill, shading, includeRoof: roofIncluded }),
    [state, bill, shading, roofIncluded]
  );

  function handleZipChange(raw: string) {
    const next = sanitizeZipInput(raw);
    setZip(next);
    const found = lookupZip(next);
    if (found.status === "matched" && found.state) setStateCode(found.state.code);
  }

  function handleStateChange(code: string) {
    setStateCode(code);
    // A manual choice always wins: drop a ZIP that points at a different state.
    const found = lookupZip(zip);
    if (found.status === "matched" && found.state && found.state.code !== code) setZip("");
  }

  function handleBillText(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 3);
    setBillText(digits);
    const n = parseInt(digits, 10);
    if (!Number.isNaN(n)) setBill(clamp(n, MIN_BILL, MAX_BILL));
  }

  function handleSlider(n: number) {
    setBill(n);
    setBillText(String(n));
  }

  const incentiveParts: string[] = [];
  if (result.federalRate > 0) incentiveParts.push(`${formatPercent(result.federalRate)} federal credit`);
  if (result.stateRate > 0) incentiveParts.push(`${formatPercent(result.stateRate)} state incentive`);
  const incentiveLabel =
    incentiveParts.length > 1
      ? `${incentiveParts.join(" + ")} = ${formatPercent(result.totalIncentiveRate)} of system cost`
      : incentiveParts.length === 1
        ? incentiveParts[0]
        : "no incentives applied";

  const paybackLabel = result.paybackYears > 25 ? "25+" : result.paybackYears.toFixed(1);
  const longTermPositive = result.twentyFiveYearSavings >= 0;

  const labelClass = "text-sm font-semibold text-slate-800";
  const fieldClass =
    "block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-900 focus:border-savings focus:outline-none focus:ring-2 focus:ring-savings/30";

  return (
    <div id="calculator" className="scroll-mt-24 space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* ------------------------------ INPUTS ------------------------------ */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6 lg:col-span-5"
          aria-label="Solar calculator inputs"
        >
          {/* Location */}
          <fieldset>
            <legend className={labelClass}>Where is your home?</legend>
            <div className="mt-2 grid grid-cols-5 gap-3">
              <div className="col-span-2">
                <label htmlFor="calc-zip" className="sr-only">
                  ZIP code
                </label>
                <input
                  id="calc-zip"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={5}
                  placeholder="ZIP code"
                  value={zip}
                  onChange={(e) => handleZipChange(e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div className="col-span-3">
                <label htmlFor="calc-state" className="sr-only">
                  State
                </label>
                <select
                  id="calc-state"
                  value={state.code}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className={fieldClass}
                >
                  {STATES.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="mt-2 min-h-[1.25rem] text-xs text-slate-500" aria-live="polite">
              {location.note ??
                (location.matchedByZip ? `ZIP matched to ${state.name}.` : "Enter your ZIP or choose your state.")}
            </p>
          </fieldset>

          {/* Monthly bill */}
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="calc-bill-range" className={labelClass}>
                Average monthly electric bill
              </label>
              <span className="text-lg font-bold text-navy">{formatUSD(bill)}</span>
            </div>
            <div className="mt-3 flex items-center gap-4">
              <input
                id="calc-bill-range"
                type="range"
                min={MIN_BILL}
                max={MAX_BILL}
                step={5}
                value={bill}
                onChange={(e) => handleSlider(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-savings"
              />
              <div className="relative w-28 shrink-0">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                <label htmlFor="calc-bill-number" className="sr-only">
                  Monthly bill in dollars
                </label>
                <input
                  id="calc-bill-number"
                  type="text"
                  inputMode="numeric"
                  value={billText}
                  onChange={(e) => handleBillText(e.target.value)}
                  onBlur={() => setBillText(String(bill))}
                  className={`${fieldClass} pl-7`}
                />
              </div>
            </div>
            <div className="mt-1 flex justify-between text-xs text-slate-400">
              <span>{formatUSD(MIN_BILL)}</span>
              <span>{formatUSD(MAX_BILL)}</span>
            </div>
          </div>

          {/* Roof condition */}
          <div>
            <p className={`${labelClass} mb-2`}>Roof condition / age</p>
            <Segmented label="Roof condition" options={ROOF_OPTIONS} value={roof} onChange={setRoof} />

            {roof === "aging" && (
              <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
                Heads up: if you replace this roof after going solar, the panels must be removed and reinstalled, which
                can add a few thousand dollars. Ask installers about roof inspections and timing.
              </p>
            )}

            {roof === "replace" && (
              <div className="mt-3 rounded-lg bg-savings-50 px-3 py-3 text-xs leading-relaxed text-savings-700">
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={bundleRoof}
                    onChange={(e) => setBundleRoof(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-savings"
                  />
                  <span>
                    <strong className="font-semibold">
                      Bundle a new roof into this project (+{formatUSD(state.avgRoofReplacementCost)} average in{" "}
                      {state.name})
                    </strong>
                    <span className="mt-1 block">
                      Replacing the roof first avoids removing and reinstalling panels later, and some installers offer
                      combined solar + roof financing, so ask about it when you compare quotes.
                    </span>
                  </span>
                </label>
              </div>
            )}
          </div>

          {/* Shading */}
          <div>
            <p className={`${labelClass} mb-2`}>Shading level</p>
            <Segmented label="Shading level" options={SHADING_OPTIONS} value={shading} onChange={setShading} />
          </div>
        </form>

        {/* ------------------------------ RESULTS ------------------------------ */}
        <section aria-label="Your solar estimate" aria-live="polite" className="space-y-4 lg:col-span-7">
          {/* State badges */}
          <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5">
              <BoltIcon className="h-3.5 w-3.5 text-amber-500" />
              {state.name}: {formatRate(state.electricityRate)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5">
              <SunIcon className="h-3.5 w-3.5 text-amber-500" />
              {state.peakSunHours.toFixed(1)} peak sun hours/day
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5">
              <CheckIcon className="h-3.5 w-3.5 text-savings" />
              Net metering: {state.netMetering}
            </span>
          </div>

          {/* System size + payback */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <p className="text-sm font-medium text-slate-500">Recommended system size</p>
              <p className="mt-1 text-4xl font-bold tracking-tight text-navy">
                {result.recommendedSystemKw.toFixed(1)} <span className="text-xl font-semibold">kW</span>
              </p>
              <p className="mt-1 text-sm text-slate-500">
                ≈ {result.panelCount} panels ({PANEL_WATTS}W each)
              </p>
              {result.systemSizeClamped && (
                <p className="mt-2 text-xs text-slate-400">
                  Sized within our 3–25 kW residential range for your usage.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <p className="text-sm font-medium text-slate-500">Estimated payback period</p>
              <p className="mt-1 text-4xl font-bold tracking-tight text-navy">
                {paybackLabel} <span className="text-xl font-semibold">years</span>
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Based on about {formatUSD(result.annualSavings)} saved per year
              </p>
              {roofIncluded && (
                <p className="mt-2 text-xs text-slate-400">Includes the roof in the project cost.</p>
              )}
            </div>
          </div>

          {/* Gross vs net */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
            <div className="grid gap-5 sm:grid-cols-2 sm:items-end">
              <div>
                <p className="text-sm font-medium text-slate-500">Gross system cost</p>
                <p className="mt-1 text-2xl font-semibold text-slate-400 line-through decoration-slate-300">
                  {formatUSD(result.grossSolarCost)}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Net cost after {result.totalIncentiveRate > 0 ? "tax credits" : "adjustments"}
                  {roofIncluded ? " (incl. roof)" : ""}
                </p>
                <p className="mt-1 text-4xl font-bold tracking-tight text-navy">{formatUSD(result.netCost)}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-savings-50 px-4 py-3 text-sm">
              <span className="font-semibold text-savings">
                You save {formatUSD(result.totalIncentiveSavings)} in incentives
              </span>
              <span className="text-savings-700">({incentiveLabel})</span>
            </div>

            {roofIncluded && (
              <p className="mt-3 text-sm text-slate-600">
                Roof replacement included: <strong>+{formatUSD(result.roofCost)}</strong>. Ask installers about
                combined solar + roof financing.
              </p>
            )}
          </div>

          {/* 25-year savings */}
          <div className="rounded-2xl border border-savings/30 bg-white p-5 shadow-card sm:p-6">
            <p className="text-sm font-medium text-slate-500">25-year net cumulative savings</p>
            <p
              className={`mt-1 text-5xl font-bold tracking-tight ${
                longTermPositive ? "text-savings" : "text-rose-600"
              }`}
            >
              {longTermPositive ? "" : "−"}
              {formatUSD(Math.abs(result.twentyFiveYearSavings))}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              After paying back the net cost, assuming about 3% yearly utility rate increases.
            </p>
          </div>

          <p className="text-xs leading-relaxed text-slate-400">
            Educational estimate based on {state.name} averages. Actual costs and savings vary by roof pitch,
            orientation, shading, utility and incentives.{" "}
            <Link href="/disclaimer" className="underline hover:text-slate-600">
              Read the full disclaimer
            </Link>
            .
          </p>
        </section>
      </div>

      {/* ---------------------------- LEAD CAPTURE ---------------------------- */}
      <LeadCaptureForm
        stateName={state.name}
        stateCode={state.code}
        zip={location.zip.length === 5 ? location.zip : ""}
        estimate={{
          systemKw: result.recommendedSystemKw,
          netCost: Math.round(result.netCost),
          monthlyBill: result.monthlyBill,
          roofIncluded,
        }}
      />
    </div>
  );
}
