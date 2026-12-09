import {
  COVERED_STATES,
  STATES,
  WAGE_AREAS,
  type StateCode,
  type WageArea,
} from "@/data/states";

export type ZipResult =
  | {
      ok: true;
      zip: string;
      state: StateCode;
      stateName: string;
      wageArea: WageArea;
    }
  | { ok: false; error: "invalid" | "unsupported"; zip: string };

/**
 * Map a ZIP code to a covered state and a wage area, using a bundled table.
 * No network call is made. Only the five covered states are in the table.
 */
export function lookupZip(input: string): ZipResult {
  const zip = input.trim();
  if (!/^\d{5}$/.test(zip)) {
    return { ok: false, error: "invalid", zip };
  }

  const prefix = Number(zip.slice(0, 3));

  for (const state of Object.values(STATES)) {
    for (const range of state.ranges) {
      if (prefix >= range.from && prefix <= range.to) {
        return {
          ok: true,
          zip,
          state: state.code,
          stateName: state.name,
          wageArea: WAGE_AREAS[range.wageArea],
        };
      }
    }
  }

  return { ok: false, error: "unsupported", zip };
}

export const COVERAGE_LABEL =
  COVERED_STATES.length > 1
    ? `${COVERED_STATES.slice(0, -1).join(", ")} and ${
        COVERED_STATES[COVERED_STATES.length - 1]
      }`
    : COVERED_STATES[0];

export const COVERAGE_NOTE = `This first version covers ${COVERAGE_LABEL} only. Other states are not in the data file yet.`;
