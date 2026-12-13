"use client";

import { useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import LeadCaptureForm from "./LeadCaptureForm";
import { CALCULATOR_STATES, findCalculatorState } from "../utils/calculatorStates";

export type HeatingSystem = "gas_furnace" | "oil_furnace" | "electric_furnace";
export type ClimateZone = "cold" | "mixed" | "mild";

interface SystemOption {
  readonly value: HeatingSystem;
  readonly label: string;
  readonly description: string;
  /** Delivered-heat efficiency (AFUE for combustion furnaces, 1.0 for resistance heat). */
  readonly efficiency: number;
}

interface ClimateOption {
  readonly value: ClimateZone;
  readonly label: string;
  readonly description: string;
  /** Months per year the heating system runs meaningfully. */
  readonly heatingMonths: number;
  /** Seasonal average heat pump coefficient of performance for this climate. */
  readonly seasonalCop: number;
  /** Design heating load used to size the equipment (BTU/hr per sq ft). */
  readonly designBtuPerSqFt: number;
  /** Installed cost per ton of ducted heat pump capacity, before incentives. */
  readonly installCostPerTon: number;
}

export interface HeatPumpInput {
  readonly homeSqFt: number;
  readonly currentSystem: HeatingSystem;
  readonly climate: ClimateZone;
  /** Typical monthly heating/energy bill during the heating season, in dollars. */
  readonly monthlyBill: number;
  /** State, utility or local incentives the homeowner expects, in dollars. */
  readonly incentives: number;
}

export interface HeatPumpEstimate {
  readonly tons: number;
  readonly grossInstallCost: number;
  readonly incentives: number;
  readonly netInstallCost: number;
  readonly heatingMonths: number;
  readonly annualCurrentCost: number;
  readonly annualHeatPumpCost: number;
  readonly annualSavings: number;
  readonly savingsPercent: number;
  readonly paybackYears: number | null;
  readonly fifteenYearNetSavings: number;
}

/**
 * Average U.S. residential energy prices used for the running-cost comparison.
 * Sources: EIA electricity (about 18.2 cents/kWh, Sept 2026), EIA residential
 * natural gas ($15.34/Mcf in 2025, about $1.50/therm). Heating oil is set between
 * the EIA 2025-26 winter forecast ($3.48/gal) and the late-2026 spike (about $6/gal)
 * so a short-term price swing does not drive a 15-year projection.
 */
const ENERGY_PRICES = {
  electricityPerKwh: 0.18,
  gasPerTherm: 1.5,
  oilPerGallon: 5.0,
} as const;

const KBTU_PER_KWH = 3.412;
const KBTU_PER_THERM = 100;
const KBTU_PER_GALLON_OIL = 138.5;
const BTU_PER_TON = 12000;
const COMPARISON_YEARS = 15;
const PAYBACK_CAP_YEARS = 30;

const MIN_HOME_SQ_FT = 500;
const MAX_HOME_SQ_FT = 6000;
const DEFAULT_HOME_SQ_FT = 2000;
const MIN_MONTHLY_BILL = 20;
const MAX_MONTHLY_BILL = 1500;
const DEFAULT_MONTHLY_BILL = 200;
const MAX_INCENTIVES = 30000;

const SYSTEM_OPTIONS: ReadonlyArray<SystemOption> = [
  {
    value: "gas_furnace",
    label: "Gas furnace",
    description: "Natural gas or propane, ~85% efficient",
    efficiency: 0.85,
  },
  {
    value: "oil_furnace",
    label: "Oil furnace",
    description: "Heating oil, ~82% efficient",
    efficiency: 0.82,
  },
  {
    value: "electric_furnace",
    label: "Electric furnace",
    description: "Electric resistance heat, 100% efficient",
    efficiency: 1.0,
  },
];

const CLIMATE_OPTIONS: ReadonlyArray<ClimateOption> = [
  {
    value: "cold",
    label: "Cold",
    description: "Long, freezing winters (Northern tier, Mountain West)",
    heatingMonths: 7,
    seasonalCop: 2.5,
    designBtuPerSqFt: 25,
    installCostPerTon: 4400,
  },
  {
    value: "mixed",
    label: "Mixed",
    description: "Cold winters, hot summers (Mid-Atlantic, Midwest)",
    heatingMonths: 5,
    seasonalCop: 3.1,
    designBtuPerSqFt: 20,
    installCostPerTon: 3800,
  },
  {
    value: "mild",
    label: "Mild",
    description: "Short, gentle winters (South, Pacific Coast)",
    heatingMonths: 3,
    seasonalCop: 3.6,
    designBtuPerSqFt: 15,
    installCostPerTon: 3400,
  },
];

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

function formatSignedCurrency(value: number): string {
  if (value === 0) return formatCurrency(0);
  return `${value > 0 ? "+" : "-"}${formatCurrency(Math.abs(value))}`;
}

function roundToNearest(value: number, step: number): number {
  return Math.round(value / step) * step;
}

function getSystemOption(system: HeatingSystem): SystemOption {
  return SYSTEM_OPTIONS.find((option) => option.value === system) ?? SYSTEM_OPTIONS[0];
}

function getClimateOption(climate: ClimateZone): ClimateOption {
  return CLIMATE_OPTIONS.find((option) => option.value === climate) ?? CLIMATE_OPTIONS[1];
}

/** Cost in dollars to deliver 1,000 BTU of heat into the home with the existing system. */
function currentSystemCostPerKbtu(system: SystemOption): number {
  switch (system.value) {
    case "gas_furnace":
      return ENERGY_PRICES.gasPerTherm / KBTU_PER_THERM / system.efficiency;
    case "oil_furnace":
      return ENERGY_PRICES.oilPerGallon / KBTU_PER_GALLON_OIL / system.efficiency;
    case "electric_furnace":
      return ENERGY_PRICES.electricityPerKwh / KBTU_PER_KWH / system.efficiency;
  }
}

/** Cost in dollars to deliver 1,000 BTU of heat into the home with a heat pump. */
function heatPumpCostPerKbtu(climate: ClimateOption): number {
  return ENERGY_PRICES.electricityPerKwh / KBTU_PER_KWH / climate.seasonalCop;
}

export function formatPayback(paybackYears: number | null): string {
  if (paybackYears === null) return "No payback";
  if (paybackYears <= 0) return "Immediate";
  if (paybackYears > PAYBACK_CAP_YEARS) return `${PAYBACK_CAP_YEARS}+ years`;
  return `${paybackYears.toFixed(1)} years`;
}

export function calculateHeatPumpSavings(input: HeatPumpInput): HeatPumpEstimate {
  const system = getSystemOption(input.currentSystem);
  const climate = getClimateOption(input.climate);

  const rawTons = (input.homeSqFt * climate.designBtuPerSqFt) / BTU_PER_TON;
  const tons = Math.min(5, Math.max(1.5, Math.round(rawTons * 2) / 2));

  const grossInstallCost = roundToNearest(tons * climate.installCostPerTon, 100);
  const incentives = Math.min(Math.max(input.incentives, 0), grossInstallCost);
  const netInstallCost = grossInstallCost - incentives;

  const annualCurrentCost = roundToNearest(input.monthlyBill * climate.heatingMonths, 10);
  const costRatio = heatPumpCostPerKbtu(climate) / currentSystemCostPerKbtu(system);
  const annualHeatPumpCost = roundToNearest(annualCurrentCost * costRatio, 10);
  const annualSavings = annualCurrentCost - annualHeatPumpCost;
  const savingsPercent = annualCurrentCost > 0 ? (annualSavings / annualCurrentCost) * 100 : 0;

  const paybackYears = annualSavings > 0 ? netInstallCost / annualSavings : null;
  const fifteenYearNetSavings = annualSavings * COMPARISON_YEARS - netInstallCost;

  return {
    tons,
    grossInstallCost,
    incentives,
    netInstallCost,
    heatingMonths: climate.heatingMonths,
    annualCurrentCost,
    annualHeatPumpCost,
    annualSavings,
    savingsPercent,
    paybackYears,
    fifteenYearNetSavings,
  };
}

const fieldClassName =
  "block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200";

const optionCardClassName =
  "block rounded-lg border border-slate-300 bg-white p-3 text-sm transition peer-checked:border-emerald-500 peer-checked:bg-emerald-50 peer-checked:ring-1 peer-checked:ring-emerald-500 peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500";

export default function HeatPumpFurnaceCalculator() {
  const [homeSqFtInput, setHomeSqFtInput] = useState<string>(String(DEFAULT_HOME_SQ_FT));
  const [currentSystem, setCurrentSystem] = useState<HeatingSystem>("gas_furnace");
  const [climate, setClimate] = useState<ClimateZone>("mixed");
  const [monthlyBillInput, setMonthlyBillInput] = useState<string>(String(DEFAULT_MONTHLY_BILL));
  const [incentivesInput, setIncentivesInput] = useState<string>("0");
  const [stateCode, setStateCode] = useState<string>("");
  const [zip, setZip] = useState<string>("");

  const homeSqFt = homeSqFtInput === "" ? NaN : Number(homeSqFtInput);
  const monthlyBill = monthlyBillInput === "" ? NaN : Number(monthlyBillInput);
  const incentives = incentivesInput === "" ? 0 : Number(incentivesInput);

  const isHomeSizeValid =
    Number.isFinite(homeSqFt) && homeSqFt >= MIN_HOME_SQ_FT && homeSqFt <= MAX_HOME_SQ_FT;
  const isBillValid =
    Number.isFinite(monthlyBill) &&
    monthlyBill >= MIN_MONTHLY_BILL &&
    monthlyBill <= MAX_MONTHLY_BILL;
  const areInputsValid = isHomeSizeValid && isBillValid;

  const estimate = useMemo<HeatPumpEstimate | null>(() => {
    if (!isHomeSizeValid || !isBillValid) return null;
    return calculateHeatPumpSavings({
      homeSqFt,
      currentSystem,
      climate,
      monthlyBill,
      incentives,
    });
  }, [homeSqFt, monthlyBill, incentives, currentSystem, climate, isHomeSizeValid, isBillValid]);

  const selectedState = findCalculatorState(stateCode);
  const isZipValid = /^\d{5}$/.test(zip);
  const systemOption = getSystemOption(currentSystem);
  const climateOption = getClimateOption(climate);

  const handleDigitsChange =
    (setter: (value: string) => void, maxLength: number) =>
    (event: ChangeEvent<HTMLInputElement>): void => {
      setter(event.target.value.replace(/\D/g, "").slice(0, maxLength));
    };

  const saves = estimate !== null && estimate.annualSavings > 0;

  const leadSection = (() => {
    if (!estimate || !areInputsValid) return null;

    if (!selectedState || !isZipValid) {
      return (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
          <h2 className="text-lg font-bold text-[#0F172A]">Want exact local pricing?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Choose your state and enter your 5-digit ZIP code above to unlock free heat pump quotes
            and local rebate checks.
          </p>
        </div>
      );
    }

    const paybackLabel = formatPayback(estimate.paybackYears);
    const summaryText = saves
      ? `Est. ${formatCurrency(estimate.netInstallCost)} net install · ${formatCurrency(estimate.annualSavings)}/yr savings · ${paybackLabel} payback`
      : `Est. ${formatCurrency(estimate.netInstallCost)} net install · ${systemOption.label.toLowerCase()} to heat pump`;

    return (
      <LeadCaptureForm
        stateName={selectedState.name}
        stateCode={selectedState.code}
        zip={zip}
        estimate={{ netCost: estimate.netInstallCost, monthlyBill }}
        toolLabel="Heat Pump vs. Furnace"
        badgeText="Free Installer Quotes"
        headingText={
          saves
            ? `Get heat pump quotes in ${selectedState.name}`
            : `Compare real installer quotes in ${selectedState.name}`
        }
        summaryText={summaryText}
        submitButtonText="Get My Free Heat Pump Quotes"
        extraLeadData={{
          calculator: "heat-pump-vs-furnace",
          homeSqFt,
          currentHeatingSystem: currentSystem,
          climateZone: climate,
          heatingSeasonMonths: estimate.heatingMonths,
          monthlyHeatingBill: monthlyBill,
          estimatedTons: estimate.tons,
          grossInstallCost: estimate.grossInstallCost,
          incentivesEntered: estimate.incentives,
          netInstallCost: estimate.netInstallCost,
          annualCurrentCost: estimate.annualCurrentCost,
          annualHeatPumpCost: estimate.annualHeatPumpCost,
          annualSavings: estimate.annualSavings,
          paybackYears:
            estimate.paybackYears === null ? undefined : Number(estimate.paybackYears.toFixed(1)),
          paybackLabel,
          fifteenYearNetSavings: estimate.fifteenYearNetSavings,
          zip,
        }}
      />
    );
  })();

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-5">
        <section
          aria-labelledby="hp-inputs-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-3"
        >
          <h2 id="hp-inputs-heading" className="text-xl font-bold text-[#0F172A]">
            Tell us about your home
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Your savings update instantly as you change any answer.
          </p>

          <div className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="hp-sqft" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Home size (sq ft)
                </label>
                <input
                  id="hp-sqft"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={homeSqFtInput}
                  onChange={handleDigitsChange(setHomeSqFtInput, 5)}
                  aria-invalid={isHomeSizeValid ? undefined : true}
                  aria-describedby="hp-sqft-help"
                  className={fieldClassName}
                />
                <p
                  id="hp-sqft-help"
                  className={`mt-1.5 text-xs ${isHomeSizeValid ? "text-slate-500" : "font-medium text-red-600"}`}
                >
                  {isHomeSizeValid
                    ? "Heated living area."
                    : `Enter a size between ${numberFormatter.format(MIN_HOME_SQ_FT)} and ${numberFormatter.format(MAX_HOME_SQ_FT)} sq ft.`}
                </p>
              </div>
              <div>
                <label htmlFor="hp-bill" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Monthly heating bill ($)
                </label>
                <input
                  id="hp-bill"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={monthlyBillInput}
                  onChange={handleDigitsChange(setMonthlyBillInput, 4)}
                  aria-invalid={isBillValid ? undefined : true}
                  aria-describedby="hp-bill-help"
                  className={fieldClassName}
                />
                <p
                  id="hp-bill-help"
                  className={`mt-1.5 text-xs ${isBillValid ? "text-slate-500" : "font-medium text-red-600"}`}
                >
                  {isBillValid
                    ? "Typical bill for heating in a winter month (fuel or electricity used for heat)."
                    : `Enter an amount between $${MIN_MONTHLY_BILL} and $${numberFormatter.format(MAX_MONTHLY_BILL)}.`}
                </p>
              </div>
            </div>

            <fieldset>
              <legend className="mb-2 block text-sm font-medium text-slate-700">
                Current heating system
              </legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {SYSTEM_OPTIONS.map((option) => (
                  <label key={option.value} className="relative block cursor-pointer">
                    <input
                      type="radio"
                      name="hp-system"
                      value={option.value}
                      checked={currentSystem === option.value}
                      onChange={() => setCurrentSystem(option.value)}
                      className="peer sr-only"
                    />
                    <span className={optionCardClassName}>
                      <span className="block font-semibold text-[#0F172A]">{option.label}</span>
                      <span className="mt-1 block text-xs text-slate-500">{option.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 block text-sm font-medium text-slate-700">Climate zone</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {CLIMATE_OPTIONS.map((option) => (
                  <label key={option.value} className="relative block cursor-pointer">
                    <input
                      type="radio"
                      name="hp-climate"
                      value={option.value}
                      checked={climate === option.value}
                      onChange={() => setClimate(option.value)}
                      className="peer sr-only"
                    />
                    <span className={optionCardClassName}>
                      <span className="block font-semibold text-[#0F172A]">{option.label}</span>
                      <span className="mt-1 block text-xs text-slate-500">{option.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="hp-incentives"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                State / utility rebates you expect ($, optional)
              </label>
              <input
                id="hp-incentives"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={incentivesInput}
                onChange={handleDigitsChange(setIncentivesInput, 5)}
                aria-describedby="hp-incentives-help"
                className={fieldClassName}
              />
              <p id="hp-incentives-help" className="mt-1.5 text-xs text-slate-500">
                The federal 25C heat pump tax credit ended after December 31, 2025, so none is
                assumed. Enter any state, utility or local rebate you&apos;ve been quoted (up to{" "}
                {formatCurrency(MAX_INCENTIVES)}).
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="hp-state"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  State
                </label>
                <select
                  id="hp-state"
                  value={stateCode}
                  onChange={(event) => setStateCode(event.target.value)}
                  className={fieldClassName}
                >
                  <option value="">Select your state</option>
                  {CALCULATOR_STATES.map((state) => (
                    <option key={state.code} value={state.code}>
                      {state.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="hp-zip" className="mb-1.5 block text-sm font-medium text-slate-700">
                  ZIP code
                </label>
                <input
                  id="hp-zip"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  placeholder="5-digit ZIP"
                  value={zip}
                  onChange={handleDigitsChange(setZip, 5)}
                  aria-invalid={zip.length > 0 && !isZipValid ? true : undefined}
                  className={fieldClassName}
                />
              </div>
            </div>
            <p className="-mt-3 text-xs text-slate-500">
              State and ZIP are used to match you with local installers and rebate programs. They
              don&apos;t change the estimate.
            </p>
          </div>
        </section>

        <aside
          aria-labelledby="hp-results-heading"
          className="rounded-2xl bg-[#0F172A] p-6 text-white shadow-lg sm:p-8 lg:col-span-2"
        >
          <h2
            id="hp-results-heading"
            className="text-sm font-semibold uppercase tracking-wide text-emerald-400"
          >
            Your estimate
          </h2>

          {estimate ? (
            <div aria-live="polite">
              <p
                className={`mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl ${
                  saves ? "text-white" : "text-amber-300"
                }`}
              >
                {formatSignedCurrency(estimate.annualSavings)}
                <span className="text-base font-semibold text-slate-300"> / year</span>
              </p>
              <p className="mt-1 text-sm text-slate-300">
                {saves
                  ? `Estimated heating savings (${Math.round(estimate.savingsPercent)}% less than your ${systemOption.label.toLowerCase()})`
                  : `Estimated change in heating cost vs. your ${systemOption.label.toLowerCase()}`}
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/5 p-4 ring-1 ring-inset ring-white/10">
                  <dt className="text-xs uppercase tracking-wide text-slate-400">Net install cost</dt>
                  <dd className="mt-1 text-lg font-bold text-white">
                    {formatCurrency(estimate.netInstallCost)}
                  </dd>
                </div>
                <div className="rounded-xl bg-white/5 p-4 ring-1 ring-inset ring-white/10">
                  <dt className="text-xs uppercase tracking-wide text-slate-400">Payback</dt>
                  <dd
                    className={`mt-1 text-lg font-bold ${saves ? "text-emerald-400" : "text-amber-300"}`}
                  >
                    {formatPayback(estimate.paybackYears)}
                  </dd>
                </div>
                <div
                  className={`col-span-2 rounded-xl p-4 ring-1 ring-inset ${
                    estimate.fifteenYearNetSavings > 0
                      ? "bg-emerald-500/10 ring-emerald-400/30"
                      : "bg-amber-400/10 ring-amber-300/30"
                  }`}
                >
                  <dt
                    className={`text-xs uppercase tracking-wide ${
                      estimate.fifteenYearNetSavings > 0 ? "text-emerald-300" : "text-amber-200"
                    }`}
                  >
                    15-year net savings
                  </dt>
                  <dd className="mt-1 text-lg font-bold text-white">
                    {formatSignedCurrency(estimate.fifteenYearNetSavings)}
                  </dd>
                  <dd className="mt-0.5 text-xs text-slate-300">
                    Total energy savings over 15 years minus the net install cost
                  </dd>
                </div>
              </dl>

              <dl className="mt-6 space-y-2 border-t border-white/10 pt-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">
                    Current heating cost ({estimate.heatingMonths} months)
                  </dt>
                  <dd className="font-medium">{formatCurrency(estimate.annualCurrentCost)}/yr</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">Heat pump heating cost</dt>
                  <dd className="font-medium">{formatCurrency(estimate.annualHeatPumpCost)}/yr</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">Estimated system size</dt>
                  <dd className="font-medium">{estimate.tons.toFixed(1)} tons</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">Installed cost before rebates</dt>
                  <dd className="font-medium">{formatCurrency(estimate.grossInstallCost)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">Rebates applied</dt>
                  <dd className="font-medium">-{formatCurrency(estimate.incentives)}</dd>
                </div>
              </dl>

              {!saves ? (
                <p className="mt-5 rounded-lg bg-amber-400/10 p-3 text-xs leading-relaxed text-amber-100 ring-1 ring-inset ring-amber-300/30">
                  At average U.S. energy prices, a {climateOption.label.toLowerCase()}-climate heat
                  pump would not beat your {systemOption.label.toLowerCase()} on heating cost alone.
                  Local electricity and gas rates, a cold-climate model, utility rebates, and the air
                  conditioning savings from replacing an aging AC can change that. A local installer
                  can run your exact numbers.
                </p>
              ) : null}

              <details className="mt-5 text-xs text-slate-300">
                <summary className="cursor-pointer font-semibold text-emerald-300">
                  Assumptions behind this estimate
                </summary>
                <ul className="mt-3 list-disc space-y-1.5 pl-4 leading-relaxed">
                  <li>
                    Electricity {(ENERGY_PRICES.electricityPerKwh * 100).toFixed(1)}¢/kWh, natural gas $
                    {ENERGY_PRICES.gasPerTherm.toFixed(2)}/therm, heating oil $
                    {ENERGY_PRICES.oilPerGallon.toFixed(2)}/gal (U.S. averages, held flat for 15
                    years).
                  </li>
                  <li>
                    Heat pump seasonal efficiency (COP) of {climateOption.seasonalCop.toFixed(1)} in a{" "}
                    {climateOption.label.toLowerCase()} climate; existing{" "}
                    {systemOption.label.toLowerCase()} at {Math.round(systemOption.efficiency * 100)}%
                    efficiency.
                  </li>
                  <li>
                    Heating runs {climateOption.heatingMonths} months a year; your monthly bill is
                    treated as the typical bill in those months.
                  </li>
                  <li>
                    Installed cost of about {formatCurrency(climateOption.installCostPerTon)} per ton
                    of ducted capacity (national ducted average is roughly $3,800/ton before
                    incentives).
                  </li>
                  <li>
                    Ignores cooling savings, maintenance differences, energy price changes and the
                    cost you would pay to replace the furnace anyway.
                  </li>
                </ul>
              </details>

              <p className="mt-5 text-xs leading-relaxed text-slate-400">
                Planning estimate only. Actual savings depend on your home, local utility rates and
                the installed equipment.
              </p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-300">
              Enter a valid home size and monthly heating bill to see your estimate.
            </p>
          )}
        </aside>
      </div>

      {leadSection}
    </div>
  );
}
