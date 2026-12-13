"use client";

import { useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import LeadCaptureForm from "./LeadCaptureForm";
import { CALCULATOR_STATES, findCalculatorState } from "../utils/calculatorStates";

export type RoofPitch = "low" | "medium" | "steep";
export type RoofMaterial = "asphalt" | "architectural" | "metal" | "tile";

interface PitchOption {
  readonly value: RoofPitch;
  readonly label: string;
  readonly description: string;
  readonly multiplier: number;
}

interface MaterialOption {
  readonly value: RoofMaterial;
  readonly label: string;
  readonly description: string;
  readonly ratePerSqFt: number;
  readonly lifespanMinYears: number;
  readonly lifespanMaxYears: number;
}

export interface RoofEstimateInput {
  readonly areaSqFt: number;
  readonly pitch: RoofPitch;
  readonly material: RoofMaterial;
}

export interface RoofEstimate {
  readonly areaSqFt: number;
  readonly pitchMultiplier: number;
  readonly ratePerSqFt: number;
  readonly wasteFactor: number;
  readonly billableSqFt: number;
  readonly averageCost: number;
  readonly lowCost: number;
  readonly highCost: number;
  readonly effectiveCostPerSqFt: number;
  readonly lifespanMinYears: number;
  readonly lifespanMaxYears: number;
  readonly lifespanMidYears: number;
  readonly costPerLifespanYear: number;
}

const WASTE_FACTOR = 1.1;
const LOW_RANGE_FACTOR = 0.85;
const HIGH_RANGE_FACTOR = 1.2;
const MIN_AREA_SQ_FT = 300;
const MAX_AREA_SQ_FT = 20000;
const DEFAULT_AREA_SQ_FT = 2000;

const PITCH_OPTIONS: ReadonlyArray<PitchOption> = [
  {
    value: "low",
    label: "Low",
    description: "Walkable, 1x–4x pitch",
    multiplier: 1.0,
  },
  {
    value: "medium",
    label: "Medium",
    description: "Typical, 5x–8x pitch",
    multiplier: 1.15,
  },
  {
    value: "steep",
    label: "Steep",
    description: "9x+ pitch, harder access",
    multiplier: 1.35,
  },
];

const MATERIAL_OPTIONS: ReadonlyArray<MaterialOption> = [
  {
    value: "asphalt",
    label: "Asphalt shingle",
    description: "Budget-friendly 3-tab",
    ratePerSqFt: 4.5,
    lifespanMinYears: 15,
    lifespanMaxYears: 20,
  },
  {
    value: "architectural",
    label: "Architectural shingle",
    description: "Thicker, dimensional look",
    ratePerSqFt: 5.8,
    lifespanMinYears: 25,
    lifespanMaxYears: 30,
  },
  {
    value: "metal",
    label: "Metal roofing",
    description: "Standing seam or panels",
    ratePerSqFt: 10.5,
    lifespanMinYears: 40,
    lifespanMaxYears: 70,
  },
  {
    value: "tile",
    label: "Tile (clay / concrete)",
    description: "Premium, heavy, very durable",
    ratePerSqFt: 12.0,
    lifespanMinYears: 50,
    lifespanMaxYears: 100,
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

function roundToNearest(value: number, step: number): number {
  return Math.round(value / step) * step;
}

function getPitchOption(pitch: RoofPitch): PitchOption {
  return PITCH_OPTIONS.find((option) => option.value === pitch) ?? PITCH_OPTIONS[1];
}

function getMaterialOption(material: RoofMaterial): MaterialOption {
  return MATERIAL_OPTIONS.find((option) => option.value === material) ?? MATERIAL_OPTIONS[1];
}

export function calculateRoofReplacement(input: RoofEstimateInput): RoofEstimate {
  const pitchOption = getPitchOption(input.pitch);
  const materialOption = getMaterialOption(input.material);

  const billableSqFt = input.areaSqFt * pitchOption.multiplier * WASTE_FACTOR;
  const rawAverage = billableSqFt * materialOption.ratePerSqFt;

  const averageCost = roundToNearest(rawAverage, 50);
  const lowCost = roundToNearest(rawAverage * LOW_RANGE_FACTOR, 50);
  const highCost = roundToNearest(rawAverage * HIGH_RANGE_FACTOR, 50);

  const lifespanMidYears = (materialOption.lifespanMinYears + materialOption.lifespanMaxYears) / 2;

  return {
    areaSqFt: input.areaSqFt,
    pitchMultiplier: pitchOption.multiplier,
    ratePerSqFt: materialOption.ratePerSqFt,
    wasteFactor: WASTE_FACTOR,
    billableSqFt: Math.round(billableSqFt),
    averageCost,
    lowCost,
    highCost,
    effectiveCostPerSqFt: averageCost / input.areaSqFt,
    lifespanMinYears: materialOption.lifespanMinYears,
    lifespanMaxYears: materialOption.lifespanMaxYears,
    lifespanMidYears,
    costPerLifespanYear: Math.round(averageCost / lifespanMidYears),
  };
}

const fieldClassName =
  "block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200";

export default function RoofReplacementCalculator() {
  const [areaInput, setAreaInput] = useState<string>(String(DEFAULT_AREA_SQ_FT));
  const [pitch, setPitch] = useState<RoofPitch>("medium");
  const [material, setMaterial] = useState<RoofMaterial>("architectural");
  const [stateCode, setStateCode] = useState<string>("");
  const [zip, setZip] = useState<string>("");

  const areaSqFt = areaInput === "" ? NaN : Number(areaInput);
  const isAreaValid =
    Number.isFinite(areaSqFt) && areaSqFt >= MIN_AREA_SQ_FT && areaSqFt <= MAX_AREA_SQ_FT;

  const estimate = useMemo<RoofEstimate | null>(() => {
    if (!isAreaValid) return null;
    return calculateRoofReplacement({ areaSqFt, pitch, material });
  }, [areaSqFt, isAreaValid, pitch, material]);

  const selectedState = findCalculatorState(stateCode);
  const isZipValid = /^\d{5}$/.test(zip);
  const materialOption = getMaterialOption(material);
  const pitchOption = getPitchOption(pitch);

  const handleAreaChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setAreaInput(event.target.value.replace(/\D/g, "").slice(0, 6));
  };

  const handleZipChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setZip(event.target.value.replace(/\D/g, "").slice(0, 5));
  };

  const leadSection = (() => {
    if (!estimate) return null;

    if (!selectedState || !isZipValid) {
      return (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
          <h2 className="text-lg font-bold text-[#0F172A]">Want exact local pricing?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Choose your state and enter your 5-digit ZIP code above to unlock free quotes from
            roofers near you.
          </p>
        </div>
      );
    }

    const lifespanLabel = `${estimate.lifespanMinYears}–${estimate.lifespanMaxYears} years`;

    return (
      <LeadCaptureForm
        stateName={selectedState.name}
        stateCode={selectedState.code}
        zip={zip}
        estimate={{ netCost: estimate.averageCost, roofIncluded: true }}
        toolLabel="Roof Replacement"
        badgeText="Free Roofing Quotes"
        headingText={`Get matched with roofers in ${selectedState.name}`}
        summaryText={`${materialOption.label} · ${numberFormatter.format(estimate.areaSqFt)} sq ft · est. ${formatCurrency(estimate.lowCost)}–${formatCurrency(estimate.highCost)}`}
        submitButtonText="Get My Free Roofing Quotes"
        extraLeadData={{
          calculator: "roof-replacement",
          roofAreaSqFt: estimate.areaSqFt,
          roofPitch: pitch,
          roofPitchMultiplier: estimate.pitchMultiplier,
          roofMaterial: material,
          materialRatePerSqFt: estimate.ratePerSqFt,
          wasteFactor: estimate.wasteFactor,
          billableSqFt: estimate.billableSqFt,
          estimatedCostLow: estimate.lowCost,
          estimatedCostAverage: estimate.averageCost,
          estimatedCostHigh: estimate.highCost,
          expectedLifespan: lifespanLabel,
          expectedLifespanMinYears: estimate.lifespanMinYears,
          expectedLifespanMaxYears: estimate.lifespanMaxYears,
          zip,
        }}
      />
    );
  })();

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-5">
        <section
          aria-labelledby="roof-inputs-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-3"
        >
          <h2 id="roof-inputs-heading" className="text-xl font-bold text-[#0F172A]">
            Describe your roof
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Four quick inputs. Your estimate updates instantly.
          </p>

          <div className="mt-6 space-y-6">
            <div>
              <label htmlFor="roof-area" className="mb-1.5 block text-sm font-medium text-slate-700">
                Roof area (sq ft)
              </label>
              <input
                id="roof-area"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={areaInput}
                onChange={handleAreaChange}
                aria-invalid={isAreaValid ? undefined : true}
                aria-describedby="roof-area-help"
                className={fieldClassName}
              />
              <p
                id="roof-area-help"
                className={`mt-1.5 text-xs ${isAreaValid ? "text-slate-500" : "font-medium text-red-600"}`}
              >
                {isAreaValid
                  ? "Total roof surface, not just your home's floor area. Average U.S. homes are roughly 1,500–3,000 sq ft of roof."
                  : `Enter a roof area between ${numberFormatter.format(MIN_AREA_SQ_FT)} and ${numberFormatter.format(MAX_AREA_SQ_FT)} sq ft.`}
              </p>
            </div>

            <fieldset>
              <legend className="mb-2 block text-sm font-medium text-slate-700">
                Roof slope / pitch
              </legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {PITCH_OPTIONS.map((option) => (
                  <label key={option.value} className="relative block cursor-pointer">
                    <input
                      type="radio"
                      name="roof-pitch"
                      value={option.value}
                      checked={pitch === option.value}
                      onChange={() => setPitch(option.value)}
                      className="peer sr-only"
                    />
                    <span className="block rounded-lg border border-slate-300 bg-white p-3 text-sm transition peer-checked:border-emerald-500 peer-checked:bg-emerald-50 peer-checked:ring-1 peer-checked:ring-emerald-500 peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500">
                      <span className="flex items-center justify-between font-semibold text-[#0F172A]">
                        {option.label}
                        <span className="text-xs font-medium text-emerald-700">
                          {option.multiplier.toFixed(2)}x
                        </span>
                      </span>
                      <span className="mt-1 block text-xs text-slate-500">{option.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 block text-sm font-medium text-slate-700">
                Roofing material
              </legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {MATERIAL_OPTIONS.map((option) => (
                  <label key={option.value} className="relative block cursor-pointer">
                    <input
                      type="radio"
                      name="roof-material"
                      value={option.value}
                      checked={material === option.value}
                      onChange={() => setMaterial(option.value)}
                      className="peer sr-only"
                    />
                    <span className="block rounded-lg border border-slate-300 bg-white p-3 text-sm transition peer-checked:border-emerald-500 peer-checked:bg-emerald-50 peer-checked:ring-1 peer-checked:ring-emerald-500 peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500">
                      <span className="flex items-center justify-between font-semibold text-[#0F172A]">
                        {option.label}
                        <span className="text-xs font-medium text-emerald-700">
                          ~${option.ratePerSqFt.toFixed(2)}/sq ft
                        </span>
                      </span>
                      <span className="mt-1 block text-xs text-slate-500">{option.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="roof-state"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  State
                </label>
                <select
                  id="roof-state"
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
                <label htmlFor="roof-zip" className="mb-1.5 block text-sm font-medium text-slate-700">
                  ZIP code
                </label>
                <input
                  id="roof-zip"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  placeholder="5-digit ZIP"
                  value={zip}
                  onChange={handleZipChange}
                  aria-invalid={zip.length > 0 && !isZipValid ? true : undefined}
                  className={fieldClassName}
                />
              </div>
            </div>
            <p className="-mt-3 text-xs text-slate-500">
              State and ZIP are used to match you with local roofers. They don&apos;t change the
              estimate below.
            </p>
          </div>
        </section>

        <aside
          aria-labelledby="roof-results-heading"
          className="rounded-2xl bg-[#0F172A] p-6 text-white shadow-lg sm:p-8 lg:col-span-2"
        >
          <h2
            id="roof-results-heading"
            className="text-sm font-semibold uppercase tracking-wide text-emerald-400"
          >
            Your estimate
          </h2>

          {estimate ? (
            <div aria-live="polite">
              <p className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
                {formatCurrency(estimate.averageCost)}
              </p>
              <p className="mt-1 text-sm text-slate-300">
                Average replacement cost (installed, incl. 10% waste)
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/5 p-4 ring-1 ring-inset ring-white/10">
                  <dt className="text-xs uppercase tracking-wide text-slate-400">Low</dt>
                  <dd className="mt-1 text-lg font-bold text-emerald-400">
                    {formatCurrency(estimate.lowCost)}
                  </dd>
                </div>
                <div className="rounded-xl bg-white/5 p-4 ring-1 ring-inset ring-white/10">
                  <dt className="text-xs uppercase tracking-wide text-slate-400">High</dt>
                  <dd className="mt-1 text-lg font-bold text-white">
                    {formatCurrency(estimate.highCost)}
                  </dd>
                </div>
                <div className="col-span-2 rounded-xl bg-emerald-500/10 p-4 ring-1 ring-inset ring-emerald-400/30">
                  <dt className="text-xs uppercase tracking-wide text-emerald-300">
                    Expected lifespan
                  </dt>
                  <dd className="mt-1 text-lg font-bold text-white">
                    {estimate.lifespanMinYears}–{estimate.lifespanMaxYears} years
                  </dd>
                  <dd className="mt-0.5 text-xs text-slate-300">
                    About {formatCurrency(estimate.costPerLifespanYear)} per year of roof life
                  </dd>
                </div>
              </dl>

              <dl className="mt-6 space-y-2 border-t border-white/10 pt-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">Roof area</dt>
                  <dd className="font-medium">{numberFormatter.format(estimate.areaSqFt)} sq ft</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">{pitchOption.label} pitch factor</dt>
                  <dd className="font-medium">{estimate.pitchMultiplier.toFixed(2)}x</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">Waste factor</dt>
                  <dd className="font-medium">+10%</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">Billable area</dt>
                  <dd className="font-medium">
                    {numberFormatter.format(estimate.billableSqFt)} sq ft
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">{materialOption.label} rate</dt>
                  <dd className="font-medium">${estimate.ratePerSqFt.toFixed(2)}/sq ft</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">Effective cost per roof sq ft</dt>
                  <dd className="font-medium">${estimate.effectiveCostPerSqFt.toFixed(2)}</dd>
                </div>
              </dl>

              <p className="mt-6 text-xs leading-relaxed text-slate-400">
                Planning estimate only. Final quotes depend on tear-off layers, decking repairs,
                local labor rates, permits, and roof complexity. The low–high range is −15% / +20%
                around the average.
              </p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-300">
              Enter a valid roof area to see your estimate.
            </p>
          )}
        </aside>
      </div>

      {leadSection}
    </div>
  );
}
