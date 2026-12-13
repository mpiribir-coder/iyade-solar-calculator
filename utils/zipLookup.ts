// utils/zipLookup.ts
// Iyade — ZIP code → state matching with graceful fallback.
//
// UX rule: this module NEVER throws and NEVER produces a "blocking" error.
// If a ZIP can't be matched (still typing, PO Box / military / territory ZIP,
// border ZIP, typo), the caller always gets back a usable state — the one
// currently selected in the State dropdown — plus a friendly note.

import { STATES, DEFAULT_STATE_CODE, getStateByCode } from "../data/statesData";
import type { StateData } from "../data/statesData";

export const ZIP_FALLBACK_NOTE =
  "State auto-selected — you can also choose your state manually.";

export type ZipLookupStatus =
  | "empty" // nothing typed
  | "incomplete" // 1–4 digits typed
  | "matched" // 5 digits, belongs to one of the 50 states
  | "unmatched"; // 5 digits, but not in any state's ranges (PO Box, military, territory, DC, typo…)

export interface ZipLookupResult {
  status: ZipLookupStatus;
  /** Digits only, max 5 characters */
  zip: string;
  /** Matched state, or null when status !== "matched" */
  state: StateData | null;
}

export interface ResolvedLocation {
  /** Always defined — the state the calculator should use. */
  state: StateData;
  zip: string;
  status: ZipLookupStatus;
  /** True when the state came from the ZIP; false when we fell back to the dropdown. */
  matchedByZip: boolean;
  /** Subtle helper text to show under the inputs, or null when nothing needs saying. */
  note: string | null;
}

// ---------------------------------------------------------------------------
// Flattened range index (built once)
// ---------------------------------------------------------------------------

interface FlatRange {
  start: number;
  end: number;
  width: number;
  state: StateData;
}

const FLAT_RANGES: FlatRange[] = STATES.flatMap((state) =>
  state.zipRanges.map(([start, end]) => ({
    start,
    end,
    width: end - start,
    state,
  }))
);

// ---------------------------------------------------------------------------
// Public helpers
// ---------------------------------------------------------------------------

/** Keeps digits only and caps at 5 characters. Safe to call on every keystroke. */
export function sanitizeZipInput(raw: string): string {
  return (raw ?? "").replace(/\D/g, "").slice(0, 5);
}

/** True only for exactly five digits. */
export function isValidZipFormat(zip: string): boolean {
  return /^\d{5}$/.test(zip);
}

/**
 * Returns the state that owns a 5-digit ZIP, or null if the input isn't a valid
 * 5-digit ZIP or doesn't fall in any state's ranges.
 *
 * Overlaps: a few ZIPs sit inside another state's numeric block (for example
 * 75502 Texarkana AR inside Texas' 75xxx, 05501 Andover MA inside Vermont's
 * 05xxx, 83414 Alta WY inside Idaho's 83xxx). When more than one range matches,
 * the NARROWEST range wins, so single-ZIP exceptions beat the broad state block.
 */
export function getStateByZip(zip: string): StateData | null {
  if (typeof zip !== "string") return null;
  const trimmed = zip.trim();
  if (!isValidZipFormat(trimmed)) return null;

  const n = parseInt(trimmed, 10);
  let best: FlatRange | null = null;

  for (const range of FLAT_RANGES) {
    if (n >= range.start && n <= range.end) {
      if (best === null || range.width < best.width) best = range;
    }
  }

  return best ? best.state : null;
}

/** Full lookup with status, useful for UI hints. Never throws. */
export function lookupZip(rawInput: string): ZipLookupResult {
  const zip = sanitizeZipInput(rawInput);

  if (zip.length === 0) return { status: "empty", zip, state: null };
  if (zip.length < 5) return { status: "incomplete", zip, state: null };

  const state = getStateByZip(zip);
  return state
    ? { status: "matched", zip, state }
    : { status: "unmatched", zip, state: null };
}

/**
 * The function the calculator should call on every ZIP / dropdown change.
 *
 *  - ZIP matches a state        → use that state (UI syncs the dropdown to it).
 *  - ZIP empty / partial / no match → use the state currently selected in the
 *    dropdown and show the soft "State auto-selected…" note (only if the user
 *    has actually typed something). The dropdown always works on its own.
 */
export function resolveLocation(
  rawZip: string,
  selectedStateCode: string
): ResolvedLocation {
  const result = lookupZip(rawZip);

  if (result.status === "matched" && result.state) {
    return {
      state: result.state,
      zip: result.zip,
      status: result.status,
      matchedByZip: true,
      note: null,
    };
  }

  const fallback =
    getStateByCode(selectedStateCode) ??
    getStateByCode(DEFAULT_STATE_CODE) ??
    STATES[0];

  return {
    state: fallback,
    zip: result.zip,
    status: result.status,
    matchedByZip: false,
    note: result.status === "empty" ? null : ZIP_FALLBACK_NOTE,
  };
}
