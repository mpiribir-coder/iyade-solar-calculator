// utils/copy.ts — shared, data-driven copy used by the FAQ and state pages.

import { FEDERAL_SOLAR_CREDIT_RATE } from "../data/statesData";
import type { NetMeteringPolicy, StateData } from "../data/statesData";
import { formatPercent } from "./solarMath";

/** Honest description of the federal credit assumption currently used by the calculator. */
export function federalCreditSummary(): string {
  if (FEDERAL_SOLAR_CREDIT_RATE > 0) {
    return (
      `Estimates assume a ${formatPercent(FEDERAL_SOLAR_CREDIT_RATE)} federal credit. ` +
      "Federal rules changed in 2025: the credit for homeowner-purchased systems (Section 25D) ended for " +
      "expenditures after December 31, 2025, while some third-party-owned systems (leases and PPAs) may still " +
      "pass through a federal credit under their own deadlines. Confirm what applies to your situation with an " +
      "installer and a tax professional."
    );
  }
  return (
    "Estimates do not include a federal tax credit. The credit for homeowner-purchased systems (Section 25D) " +
    "ended for expenditures after December 31, 2025, though some third-party-owned systems (leases and PPAs) " +
    "may still pass through federal savings. Ask installers what applies to you."
  );
}

export function netMeteringExplainer(
  policy: NetMeteringPolicy,
  stateName: string
): string {
  switch (policy) {
    case "Full Retail":
      return `${stateName} generally credits excess solar power sent to the grid at or near the full retail rate, so each exported kWh offsets a kWh you buy later. That is the most favorable setup for payback.`;
    case "Partial / Avoided Cost":
      return `In ${stateName}, exported solar power is typically credited below the retail rate (for example an avoided-cost or time-based export rate). Payback is usually best when you use most of your solar power on-site or add battery storage.`;
    default:
      return `Net metering rules in ${stateName} are set utility by utility. Check your utility's current tariff or ask local installers how exports are credited before you decide.`;
  }
}

export function stateIncentiveSummary(state: StateData): string {
  if (state.stateIncentivePercent > 0) {
    return (
      `Iyade models an average state-level benefit of about ${state.stateIncentivePercent}% of gross system cost in ${state.name}, ` +
      "based on the tax credits, rebates and production incentives historically available there. Caps, eligibility and funding " +
      "change often, so verify current programs at dsireusa.org or with your installer."
    );
  }
  return (
    `Iyade does not model a broad statewide solar credit for ${state.name}. Local utility rebates, property or sales tax ` +
    "exemptions and other programs may still apply, so check dsireusa.org or ask your installer."
  );
}
