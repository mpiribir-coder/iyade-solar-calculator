// utils/solarMath.ts
// Iyade — 100% self-contained solar ROI math engine (no external APIs).
// Formulas follow the product spec exactly; every assumption is a named constant.

import {
  FEDERAL_SOLAR_CREDIT_RATE,
  MAX_TOTAL_INCENTIVE_RATE,
} from "../data/statesData";
import type { StateData } from "../data/statesData";

// ---------------------------------------------------------------------------
// Assumptions
// ---------------------------------------------------------------------------

export const MIN_BILL = 50;
export const MAX_BILL = 650;
export const DEFAULT_BILL = 185;

export const MIN_SYSTEM_KW = 3.0;
export const MAX_SYSTEM_KW = 25.0;
export const PANEL_WATTS = 400;

/** System derate / production efficiency (inverter losses, wiring, soiling, temperature). */
export const SYSTEM_EFFICIENCY = 0.8;
/** Share of the electric bill the system is assumed to offset. */
export const BILL_OFFSET_RATE = 0.9;
/** Simple multiplier standing in for ~3% annual utility-rate inflation (per product spec). */
export const UTILITY_INFLATION_MULTIPLIER = 1.03;
export const DAYS_PER_MONTH = 30;
export const ANALYSIS_YEARS = 25;

// ---------------------------------------------------------------------------
// Option lists (shared by the UI)
// ---------------------------------------------------------------------------

export type ShadingLevel = "full" | "partial" | "heavy";
export type RoofCondition = "good" | "aging" | "replace";

export const SHADING_OPTIONS: ReadonlyArray<{
  value: ShadingLevel;
  label: string;
  factor: number;
}> = [
  { value: "full", label: "Full Sun (100%)", factor: 1.0 },
  { value: "partial", label: "Partial Shade (85%)", factor: 0.85 },
  { value: "heavy", label: "Heavy Shade (70%)", factor: 0.7 },
];

export const ROOF_OPTIONS: ReadonlyArray<{
  value: RoofCondition;
  label: string;
}> = [
  { value: "good", label: "Good Condition (0–10 yrs)" },
  { value: "aging", label: "Aging (10–15 yrs)" },
  { value: "replace", label: "Needs Replacement (15+ yrs)" },
];

export function getShadingFactor(level: ShadingLevel): number {
  return SHADING_OPTIONS.find((o) => o.value === level)?.factor ?? 1.0;
}

// ---------------------------------------------------------------------------
// Calculation
// ---------------------------------------------------------------------------

export interface SolarInputs {
  state: StateData;
  monthlyBill: number;
  shading: ShadingLevel;
  /** Add the state's average roof replacement cost to the bundled project. */
  includeRoof: boolean;
}

export interface SolarResult {
  monthlyBill: number;
  monthlyKwh: number;
  shadingFactor: number;
  recommendedSystemKw: number;
  panelCount: number;
  grossSolarCost: number;
  roofCost: number;
  federalRate: number;
  stateRate: number;
  totalIncentiveRate: number;
  totalIncentiveSavings: number;
  federalSavings: number;
  stateSavings: number;
  netCost: number;
  annualSavings: number;
  paybackYears: number;
  twentyFiveYearSavings: number;
  /** True when the raw size had to be clamped to the 3–25 kW range. */
  systemSizeClamped: boolean;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function calculateSolar(inputs: SolarInputs): SolarResult {
  const { state, shading, includeRoof } = inputs;
  const monthlyBill = clamp(
    Number.isFinite(inputs.monthlyBill) ? inputs.monthlyBill : DEFAULT_BILL,
    MIN_BILL,
    MAX_BILL
  );

  const monthlyKwh = monthlyBill / state.electricityRate;
  const shadingFactor = getShadingFactor(shading);

  const rawKw =
    monthlyKwh /
    (DAYS_PER_MONTH * state.peakSunHours * SYSTEM_EFFICIENCY * shadingFactor);
  const clampedKw = clamp(rawKw, MIN_SYSTEM_KW, MAX_SYSTEM_KW);
  const recommendedSystemKw = Math.round(clampedKw * 10) / 10;
  const systemSizeClamped = clampedKw !== rawKw;

  const panelCount = Math.ceil((recommendedSystemKw * 1000) / PANEL_WATTS);

  const grossSolarCost = recommendedSystemKw * 1000 * state.costPerWatt;
  const roofCost = includeRoof ? state.avgRoofReplacementCost : 0;

  const federalRate = FEDERAL_SOLAR_CREDIT_RATE;
  const totalIncentiveRate = Math.min(
    federalRate + state.stateIncentivePercent / 100,
    MAX_TOTAL_INCENTIVE_RATE
  );
  const stateRate = totalIncentiveRate - federalRate;
  const totalIncentiveSavings = grossSolarCost * totalIncentiveRate;
  const federalSavings = grossSolarCost * federalRate;
  const stateSavings = totalIncentiveSavings - federalSavings;

  const netCost = grossSolarCost - totalIncentiveSavings + roofCost;

  const annualSavings = monthlyBill * 12 * BILL_OFFSET_RATE;
  const paybackYears = annualSavings > 0 ? netCost / annualSavings : Infinity;
  const twentyFiveYearSavings =
    annualSavings * ANALYSIS_YEARS * UTILITY_INFLATION_MULTIPLIER - netCost;

  return {
    monthlyBill,
    monthlyKwh,
    shadingFactor,
    recommendedSystemKw,
    panelCount,
    grossSolarCost,
    roofCost,
    federalRate,
    stateRate,
    totalIncentiveRate,
    totalIncentiveSavings,
    federalSavings,
    stateSavings,
    netCost,
    annualSavings,
    paybackYears,
    twentyFiveYearSavings,
    systemSizeClamped,
  };
}

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatUSD(value: number): string {
  return usd.format(Math.round(value));
}

export function formatRate(value: number): string {
  return `$${value.toFixed(2)}/kWh`;
}

export function formatPercent(rate: number): string {
  // Round first so floating-point noise (0.55 - 0.3 = 0.25000000000000006) doesn't show up as "25.0%".
  const pct = Math.round(rate * 1000) / 10;
  return `${Number.isInteger(pct) ? pct : pct.toFixed(1)}%`;
}
