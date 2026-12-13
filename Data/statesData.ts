// data/statesData.ts
// Iyade — US Solar & Roof ROI Calculator
// Complete 50-state baseline dataset (no placeholders).
//
// NOTE ON ACCURACY: all figures are rounded baseline averages meant for
// educational estimates. Utility rates, state incentives and net-metering rules
// change often — review this file at least once or twice a year.

export type NetMeteringPolicy =
  | "Full Retail"
  | "Partial / Avoided Cost"
  | "Varies by Utility";

/** [startZip, endZip] inclusive. ZIPs are stored as integers, so ZIP 01001 is 1001. */
export type ZipRange = [number, number];

export interface StateData {
  code: string;
  name: string;
  slug: string;
  /** Average residential electricity rate, $/kWh */
  electricityRate: number;
  /** Average daily peak sun hours */
  peakSunHours: number;
  /** Average residential install cost before incentives, $/W */
  costPerWatt: number;
  /** Extra state credit / average rebate, % of gross system cost (on top of federal credit) */
  stateIncentivePercent: number;
  netMetering: NetMeteringPolicy;
  /** Average asphalt shingle roof replacement for a ~2,000 sq ft home, USD */
  avgRoofReplacementCost: number;
  zipRanges: ZipRange[];
}

/**
 * Federal residential solar credit rate used by the calculator (spec: 30%).
 *
 * IMPORTANT: under the One Big Beautiful Bill Act (signed July 4, 2025) the
 * Section 25D credit for customer-owned residential systems ended for
 * expenditures after Dec 31, 2025. Solar leases / PPAs can still pass through a
 * 30% commercial credit (48E) if they meet its construction deadlines. Set this
 * to 0 (or reword the UI) if you want the calculator to reflect a cash/loan
 * purchase in 2026 or later. Everything downstream reads this one constant.
 */
export const FEDERAL_SOLAR_CREDIT_RATE = 0.3;

/** Cap on combined federal + state incentive rate used by the math engine. */
export const MAX_TOTAL_INCENTIVE_RATE = 0.65;

export const DEFAULT_STATE_CODE = "TX";

export const STATES: StateData[] = [
  {
    code: "AL",
    name: "Alabama",
    slug: "alabama",
    electricityRate: 0.15,
    peakSunHours: 4.7,
    costPerWatt: 2.85,
    stateIncentivePercent: 0,
    netMetering: "Varies by Utility",
    avgRoofReplacementCost: 10500,
    zipRanges: [[35004, 36925]],
  },
  {
    code: "AK",
    name: "Alaska",
    slug: "alaska",
    electricityRate: 0.25,
    peakSunHours: 3.0,
    costPerWatt: 3.35,
    stateIncentivePercent: 0,
    netMetering: "Varies by Utility",
    avgRoofReplacementCost: 15500,
    zipRanges: [[99501, 99950]],
  },
  {
    code: "AZ",
    name: "Arizona",
    slug: "arizona",
    electricityRate: 0.14,
    peakSunHours: 6.5,
    costPerWatt: 2.65,
    stateIncentivePercent: 3, // state credit: 25% capped at $1,000
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 11500,
    zipRanges: [[85001, 86599]],
  },
  {
    code: "AR",
    name: "Arkansas",
    slug: "arkansas",
    electricityRate: 0.12,
    peakSunHours: 4.8,
    costPerWatt: 2.9,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 10000,
    // 75502 = Texarkana, AR (sits inside Texas' 75xxx block)
    zipRanges: [
      [71601, 72959],
      [75502, 75502],
    ],
  },
  {
    code: "CA",
    name: "California",
    slug: "california",
    electricityRate: 0.32,
    peakSunHours: 5.6,
    costPerWatt: 2.95,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost", // NEM 3.0 / net billing tariff
    avgRoofReplacementCost: 15500,
    zipRanges: [[90001, 96162]],
  },
  {
    code: "CO",
    name: "Colorado",
    slug: "colorado",
    electricityRate: 0.15,
    peakSunHours: 5.5,
    costPerWatt: 2.85,
    stateIncentivePercent: 0,
    netMetering: "Full Retail",
    avgRoofReplacementCost: 13500,
    zipRanges: [[80001, 81699]],
  },
  {
    code: "CT",
    name: "Connecticut",
    slug: "connecticut",
    electricityRate: 0.3,
    peakSunHours: 4.1,
    costPerWatt: 3.1,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 14500,
    zipRanges: [[6001, 6928]],
  },
  {
    code: "DE",
    name: "Delaware",
    slug: "delaware",
    electricityRate: 0.16,
    peakSunHours: 4.4,
    costPerWatt: 2.95,
    stateIncentivePercent: 4,
    netMetering: "Full Retail",
    avgRoofReplacementCost: 12500,
    zipRanges: [[19701, 19999]],
  },
  {
    code: "FL",
    name: "Florida",
    slug: "florida",
    electricityRate: 0.15,
    peakSunHours: 5.2,
    costPerWatt: 2.7,
    stateIncentivePercent: 0, // sales + property tax exemptions not counted here
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 12500,
    zipRanges: [
      [32003, 33999],
      [34100, 34997],
    ],
  },
  {
    code: "GA",
    name: "Georgia",
    slug: "georgia",
    electricityRate: 0.14,
    peakSunHours: 4.9,
    costPerWatt: 2.75,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 11000,
    zipRanges: [
      [30002, 31999],
      [39801, 39999],
    ],
  },
  {
    code: "HI",
    name: "Hawaii",
    slug: "hawaii",
    electricityRate: 0.42,
    peakSunHours: 5.6,
    costPerWatt: 3.3,
    stateIncentivePercent: 20, // state credit: 35% capped at $5,000 per system
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 16000,
    zipRanges: [[96701, 96898]],
  },
  {
    code: "ID",
    name: "Idaho",
    slug: "idaho",
    electricityRate: 0.11,
    peakSunHours: 4.7,
    costPerWatt: 2.9,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 11500,
    zipRanges: [[83201, 83899]],
  },
  {
    code: "IL",
    name: "Illinois",
    slug: "illinois",
    electricityRate: 0.16,
    peakSunHours: 4.2,
    costPerWatt: 2.85,
    stateIncentivePercent: 10, // Illinois Shines SRECs + smart inverter rebate
    netMetering: "Full Retail",
    avgRoofReplacementCost: 12500,
    zipRanges: [[60001, 62999]],
  },
  {
    code: "IN",
    name: "Indiana",
    slug: "indiana",
    electricityRate: 0.15,
    peakSunHours: 4.2,
    costPerWatt: 2.85,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 11000,
    zipRanges: [[46001, 47999]],
  },
  {
    code: "IA",
    name: "Iowa",
    slug: "iowa",
    electricityRate: 0.13,
    peakSunHours: 4.4,
    costPerWatt: 2.9,
    stateIncentivePercent: 12, // state credit: 15% capped at $5,000
    netMetering: "Varies by Utility",
    avgRoofReplacementCost: 11000,
    zipRanges: [[50001, 52899]],
  },
  {
    code: "KS",
    name: "Kansas",
    slug: "kansas",
    electricityRate: 0.14,
    peakSunHours: 5.0,
    costPerWatt: 2.9,
    stateIncentivePercent: 0,
    netMetering: "Varies by Utility",
    avgRoofReplacementCost: 11000,
    zipRanges: [[66001, 67999]],
  },
  {
    code: "KY",
    name: "Kentucky",
    slug: "kentucky",
    electricityRate: 0.12,
    peakSunHours: 4.3,
    costPerWatt: 2.9,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 10500,
    // 45275 = Erlanger, KY (sits inside Ohio's 45xxx block)
    zipRanges: [
      [40001, 42799],
      [45275, 45275],
    ],
  },
  {
    code: "LA",
    name: "Louisiana",
    slug: "louisiana",
    electricityRate: 0.12,
    peakSunHours: 4.8,
    costPerWatt: 2.95,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 11500,
    zipRanges: [[70001, 71499]],
  },
  {
    code: "ME",
    name: "Maine",
    slug: "maine",
    electricityRate: 0.27,
    peakSunHours: 4.0,
    costPerWatt: 3.1,
    stateIncentivePercent: 2,
    netMetering: "Varies by Utility",
    avgRoofReplacementCost: 13500,
    zipRanges: [[3901, 4992]],
  },
  {
    code: "MD",
    name: "Maryland",
    slug: "maryland",
    electricityRate: 0.17,
    peakSunHours: 4.4,
    costPerWatt: 2.85,
    stateIncentivePercent: 5, // clean energy grant + SRECs
    netMetering: "Full Retail",
    avgRoofReplacementCost: 13000,
    zipRanges: [[20601, 21930]],
  },
  {
    code: "MA",
    name: "Massachusetts",
    slug: "massachusetts",
    electricityRate: 0.31,
    peakSunHours: 4.1,
    costPerWatt: 3.15,
    stateIncentivePercent: 8, // state credit 15% capped at $1,000 + SMART program
    netMetering: "Full Retail",
    avgRoofReplacementCost: 15500,
    // 05501 and 05544 = Andover, MA (IRS) sit inside Vermont's 05xxx block
    zipRanges: [
      [1001, 2799],
      [5501, 5501],
      [5544, 5544],
    ],
  },
  {
    code: "MI",
    name: "Michigan",
    slug: "michigan",
    electricityRate: 0.2,
    peakSunHours: 3.9,
    costPerWatt: 2.95,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 12000,
    zipRanges: [[48001, 49999]],
  },
  {
    code: "MN",
    name: "Minnesota",
    slug: "minnesota",
    electricityRate: 0.14,
    peakSunHours: 4.2,
    costPerWatt: 3.0,
    stateIncentivePercent: 0,
    netMetering: "Full Retail",
    avgRoofReplacementCost: 12500,
    zipRanges: [[55001, 56799]],
  },
  {
    code: "MS",
    name: "Mississippi",
    slug: "mississippi",
    electricityRate: 0.13,
    peakSunHours: 4.8,
    costPerWatt: 2.95,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 10000,
    zipRanges: [[38601, 39776]],
  },
  {
    code: "MO",
    name: "Missouri",
    slug: "missouri",
    electricityRate: 0.12,
    peakSunHours: 4.6,
    costPerWatt: 2.85,
    stateIncentivePercent: 0,
    netMetering: "Full Retail",
    avgRoofReplacementCost: 11000,
    zipRanges: [[63001, 65899]],
  },
  {
    code: "MT",
    name: "Montana",
    slug: "montana",
    electricityRate: 0.12,
    peakSunHours: 4.6,
    costPerWatt: 3.05,
    stateIncentivePercent: 2, // state credit up to $500
    netMetering: "Full Retail",
    avgRoofReplacementCost: 12500,
    zipRanges: [[59001, 59999]],
  },
  {
    code: "NE",
    name: "Nebraska",
    slug: "nebraska",
    electricityRate: 0.11,
    peakSunHours: 4.8,
    costPerWatt: 2.95,
    stateIncentivePercent: 0,
    netMetering: "Varies by Utility",
    avgRoofReplacementCost: 11000,
    zipRanges: [[68001, 69399]],
  },
  {
    code: "NV",
    name: "Nevada",
    slug: "nevada",
    electricityRate: 0.14,
    peakSunHours: 6.3,
    costPerWatt: 2.7,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 12500,
    zipRanges: [[88901, 89898]],
  },
  {
    code: "NH",
    name: "New Hampshire",
    slug: "new-hampshire",
    electricityRate: 0.25,
    peakSunHours: 4.1,
    costPerWatt: 3.1,
    stateIncentivePercent: 3,
    netMetering: "Full Retail",
    avgRoofReplacementCost: 14000,
    zipRanges: [[3031, 3897]],
  },
  {
    code: "NJ",
    name: "New Jersey",
    slug: "new-jersey",
    electricityRate: 0.19,
    peakSunHours: 4.3,
    costPerWatt: 2.8,
    stateIncentivePercent: 3, // TREC / SREC-II + sales tax exemption
    netMetering: "Full Retail",
    avgRoofReplacementCost: 14500,
    zipRanges: [[7001, 8989]],
  },
  {
    code: "NM",
    name: "New Mexico",
    slug: "new-mexico",
    electricityRate: 0.15,
    peakSunHours: 6.4,
    costPerWatt: 2.8,
    stateIncentivePercent: 10, // state credit: 10% capped at $6,000
    netMetering: "Full Retail",
    avgRoofReplacementCost: 11500,
    zipRanges: [[87001, 88499]],
  },
  {
    code: "NY",
    name: "New York",
    slug: "new-york",
    electricityRate: 0.24,
    peakSunHours: 4.0,
    costPerWatt: 3.1,
    stateIncentivePercent: 20, // state credit: 25% capped at $5,000 + NY-Sun
    netMetering: "Full Retail",
    avgRoofReplacementCost: 15000,
    // 00501 and 00544 = Holtsville, NY (IRS)
    zipRanges: [
      [10001, 14999],
      [501, 501],
      [544, 544],
    ],
  },
  {
    code: "NC",
    name: "North Carolina",
    slug: "north-carolina",
    electricityRate: 0.13,
    peakSunHours: 4.7,
    costPerWatt: 2.8,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 11000,
    zipRanges: [[27001, 28999]],
  },
  {
    code: "ND",
    name: "North Dakota",
    slug: "north-dakota",
    electricityRate: 0.11,
    peakSunHours: 4.5,
    costPerWatt: 3.1,
    stateIncentivePercent: 0,
    netMetering: "Varies by Utility",
    avgRoofReplacementCost: 11500,
    zipRanges: [[58001, 58899]],
  },
  {
    code: "OH",
    name: "Ohio",
    slug: "ohio",
    electricityRate: 0.15,
    peakSunHours: 4.0,
    costPerWatt: 2.9,
    stateIncentivePercent: 0,
    netMetering: "Full Retail",
    avgRoofReplacementCost: 11500,
    zipRanges: [[43001, 45999]],
  },
  {
    code: "OK",
    name: "Oklahoma",
    slug: "oklahoma",
    electricityRate: 0.12,
    peakSunHours: 5.1,
    costPerWatt: 2.85,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 10500,
    zipRanges: [[73001, 74999]],
  },
  {
    code: "OR",
    name: "Oregon",
    slug: "oregon",
    electricityRate: 0.13,
    peakSunHours: 4.0,
    costPerWatt: 3.05,
    stateIncentivePercent: 5, // Oregon Solar + Storage Rebate Program
    netMetering: "Full Retail",
    avgRoofReplacementCost: 13000,
    zipRanges: [[97001, 97920]],
  },
  {
    code: "PA",
    name: "Pennsylvania",
    slug: "pennsylvania",
    electricityRate: 0.17,
    peakSunHours: 4.0,
    costPerWatt: 2.9,
    stateIncentivePercent: 0,
    netMetering: "Full Retail",
    avgRoofReplacementCost: 12500,
    zipRanges: [[15001, 19699]],
  },
  {
    code: "RI",
    name: "Rhode Island",
    slug: "rhode-island",
    electricityRate: 0.31,
    peakSunHours: 4.2,
    costPerWatt: 3.15,
    stateIncentivePercent: 4,
    netMetering: "Full Retail",
    avgRoofReplacementCost: 14500,
    zipRanges: [[2801, 2999]],
  },
  {
    code: "SC",
    name: "South Carolina",
    slug: "south-carolina",
    electricityRate: 0.14,
    peakSunHours: 4.9,
    costPerWatt: 2.75,
    stateIncentivePercent: 25, // state credit: 25% of cost, claimed up to $3,500/yr
    netMetering: "Partial / Avoided Cost", // Solar Choice tariffs
    avgRoofReplacementCost: 11000,
    zipRanges: [[29001, 29999]],
  },
  {
    code: "SD",
    name: "South Dakota",
    slug: "south-dakota",
    electricityRate: 0.12,
    peakSunHours: 4.8,
    costPerWatt: 3.05,
    stateIncentivePercent: 0,
    netMetering: "Varies by Utility",
    avgRoofReplacementCost: 11500,
    zipRanges: [[57001, 57799]],
  },
  {
    code: "TN",
    name: "Tennessee",
    slug: "tennessee",
    electricityRate: 0.13,
    peakSunHours: 4.6,
    costPerWatt: 2.85,
    stateIncentivePercent: 0,
    netMetering: "Varies by Utility",
    avgRoofReplacementCost: 10500,
    zipRanges: [[37010, 38589]],
  },
  {
    code: "TX",
    name: "Texas",
    slug: "texas",
    electricityRate: 0.15,
    peakSunHours: 5.4,
    costPerWatt: 2.75,
    stateIncentivePercent: 0, // property tax exemption not counted here
    netMetering: "Varies by Utility",
    avgRoofReplacementCost: 11500,
    // 73301 and 73344 = Austin (IRS), 88510-88589 = El Paso
    zipRanges: [
      [75001, 79999],
      [73301, 73301],
      [73344, 73344],
      [88510, 88589],
    ],
  },
  {
    code: "UT",
    name: "Utah",
    slug: "utah",
    electricityRate: 0.11,
    peakSunHours: 5.6,
    costPerWatt: 2.8,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 12000,
    zipRanges: [[84001, 84799]],
  },
  {
    code: "VT",
    name: "Vermont",
    slug: "vermont",
    electricityRate: 0.22,
    peakSunHours: 3.9,
    costPerWatt: 3.15,
    stateIncentivePercent: 0,
    netMetering: "Full Retail",
    avgRoofReplacementCost: 14000,
    zipRanges: [[5001, 5907]],
  },
  {
    code: "VA",
    name: "Virginia",
    slug: "virginia",
    electricityRate: 0.14,
    peakSunHours: 4.5,
    costPerWatt: 2.85,
    stateIncentivePercent: 0,
    netMetering: "Varies by Utility",
    avgRoofReplacementCost: 12500,
    // 201xx = Dulles / Loudoun area, which sits inside the DC/MD 20xxx block
    zipRanges: [
      [20101, 20199],
      [22001, 24699],
    ],
  },
  {
    code: "WA",
    name: "Washington",
    slug: "washington",
    electricityRate: 0.12,
    peakSunHours: 3.7,
    costPerWatt: 3.1,
    stateIncentivePercent: 0,
    netMetering: "Full Retail",
    avgRoofReplacementCost: 14000,
    zipRanges: [[98001, 99403]],
  },
  {
    code: "WV",
    name: "West Virginia",
    slug: "west-virginia",
    electricityRate: 0.15,
    peakSunHours: 4.0,
    costPerWatt: 3.05,
    stateIncentivePercent: 0,
    netMetering: "Varies by Utility",
    avgRoofReplacementCost: 10500,
    zipRanges: [[24701, 26886]],
  },
  {
    code: "WI",
    name: "Wisconsin",
    slug: "wisconsin",
    electricityRate: 0.17,
    peakSunHours: 4.1,
    costPerWatt: 2.95,
    stateIncentivePercent: 0,
    netMetering: "Varies by Utility",
    avgRoofReplacementCost: 12000,
    zipRanges: [[53001, 54999]],
  },
  {
    code: "WY",
    name: "Wyoming",
    slug: "wyoming",
    electricityRate: 0.12,
    peakSunHours: 5.2,
    costPerWatt: 3.15,
    stateIncentivePercent: 0,
    netMetering: "Partial / Avoided Cost",
    avgRoofReplacementCost: 12000,
    // 83414 = Alta, WY (sits inside Idaho's 83xxx block)
    zipRanges: [
      [82001, 83128],
      [83414, 83414],
    ],
  },
];

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

export const STATES_BY_CODE: Record<string, StateData> = Object.fromEntries(
  STATES.map((s) => [s.code, s])
);

export const STATES_BY_SLUG: Record<string, StateData> = Object.fromEntries(
  STATES.map((s) => [s.slug, s])
);

export function getStateByCode(code: string): StateData | undefined {
  return STATES_BY_CODE[code.toUpperCase()];
}

export function getStateBySlug(slug: string): StateData | undefined {
  return STATES_BY_SLUG[slug.toLowerCase()];
}

/** National average residential rate ($/kWh) across the 50 states, for comparisons. */
export const NATIONAL_AVG_ELECTRICITY_RATE: number =
  Math.round(
    (STATES.reduce((sum, s) => sum + s.electricityRate, 0) / STATES.length) * 1000
  ) / 1000;

