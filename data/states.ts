import { CHECKED_AT, SOURCES } from "./source-registry";

export type StateCode = "NY" | "CA" | "MA" | "CO" | "MI";

export type WageArea = {
  id: string;
  /** Area name exactly as published by BLS/O*NET. */
  name: string;
  /** Median annual wage, SOC 49-9021, May 2025. */
  medianAnnual: number;
  survey: "May 2025";
  url: string;
};

/** National median, used as the denominator of the wage index. */
export const NATIONAL_WAGE: WageArea = {
  id: "us",
  name: "United States",
  medianAnnual: 61010,
  survey: "May 2025",
  url: "https://www.onetonline.org/link/localwages/49-9021.00?st=NY",
};

export const WAGE_AREAS: Record<string, WageArea> = {
  "ny-metro": {
    id: "ny-metro",
    name: "New York-Newark-Jersey City, NY-NJ",
    medianAnnual: 77990,
    survey: "May 2025",
    url: "https://www.onetonline.org/link/localwages/49-9021.00?st=NY",
  },
  "ny-state": {
    id: "ny-state",
    name: "New York (statewide)",
    medianAnnual: 74430,
    survey: "May 2025",
    url: "https://www.onetonline.org/link/localwages/49-9021.00?st=NY",
  },
  "ma-boston": {
    id: "ma-boston",
    name: "Boston-Cambridge-Newton, MA-NH",
    medianAnnual: 78530,
    survey: "May 2025",
    url: "https://www.onetonline.org/link/localwages/49-9021.00?st=MA",
  },
  "ma-state": {
    id: "ma-state",
    name: "Massachusetts (statewide)",
    medianAnnual: 77300,
    survey: "May 2025",
    url: "https://www.onetonline.org/link/localwages/49-9021.00?st=MA",
  },
  "ca-la": {
    id: "ca-la",
    name: "Los Angeles-Long Beach-Anaheim, CA",
    medianAnnual: 73830,
    survey: "May 2025",
    url: "https://www.onetonline.org/link/localwages/49-9021.00?st=CA",
  },
  "ca-sf": {
    id: "ca-sf",
    name: "San Francisco-Oakland-Fremont, CA",
    medianAnnual: 78490,
    survey: "May 2025",
    url: "https://www.onetonline.org/link/localwages/49-9021.00?st=CA",
  },
  "ca-state": {
    id: "ca-state",
    name: "California (statewide)",
    medianAnnual: 72560,
    survey: "May 2025",
    url: "https://www.onetonline.org/link/localwages/49-9021.00?st=CA",
  },
  "co-denver": {
    id: "co-denver",
    name: "Denver-Aurora-Centennial, CO",
    medianAnnual: 71580,
    survey: "May 2025",
    url: "https://www.onetonline.org/link/localwages/49-9021.00?st=CO",
  },
  "co-state": {
    id: "co-state",
    name: "Colorado (statewide)",
    medianAnnual: 65200,
    survey: "May 2025",
    url: "https://www.onetonline.org/link/localwages/49-9021.00?st=CO",
  },
  "mi-detroit": {
    id: "mi-detroit",
    name: "Detroit-Warren-Dearborn, MI",
    medianAnnual: 63170,
    survey: "May 2025",
    url: "https://www.onetonline.org/link/localwages/49-9021.00?st=MI",
  },
  "mi-state": {
    id: "mi-state",
    name: "Michigan (statewide)",
    medianAnnual: 60850,
    survey: "May 2025",
    url: "https://www.onetonline.org/link/localwages/49-9021.00?st=MI",
  },
};

export type ZipRange = {
  /** First 3 digits of the ZIP code, inclusive. */
  from: number;
  to: number;
  /** Wage area used for the labor index. */
  wageArea: keyof typeof WAGE_AREAS;
};

export type StateInfo = {
  code: StateCode;
  name: string;
  ranges: ZipRange[];
};

/**
 * ZIP prefix (first 3 digits) to state and to the wage area we use for the
 * labor index. Ranges are the standard USPS prefix blocks for these states.
 * We only carry the five states this version covers.
 *
 * Where a prefix block is not inside one of the metro areas we have BLS data
 * for, we fall back to the statewide median wage.
 */
export const STATES: Record<StateCode, StateInfo> = {
  NY: {
    code: "NY",
    name: "New York",
    ranges: [
      { from: 100, to: 119, wageArea: "ny-metro" },
      { from: 120, to: 149, wageArea: "ny-state" },
    ],
  },
  CA: {
    code: "CA",
    name: "California",
    ranges: [
      { from: 900, to: 918, wageArea: "ca-la" },
      { from: 940, to: 949, wageArea: "ca-sf" },
      { from: 919, to: 939, wageArea: "ca-state" },
      { from: 950, to: 961, wageArea: "ca-state" },
    ],
  },
  MA: {
    code: "MA",
    name: "Massachusetts",
    ranges: [
      { from: 21, to: 24, wageArea: "ma-boston" },
      { from: 10, to: 27, wageArea: "ma-state" },
    ],
  },
  CO: {
    code: "CO",
    name: "Colorado",
    ranges: [
      { from: 800, to: 804, wageArea: "co-denver" },
      { from: 805, to: 816, wageArea: "co-state" },
    ],
  },
  MI: {
    code: "MI",
    name: "Michigan",
    ranges: [
      { from: 480, to: 483, wageArea: "mi-detroit" },
      { from: 484, to: 499, wageArea: "mi-state" },
    ],
  },
};

export const COVERED_STATES = Object.values(STATES).map((s) => s.name);

export const WAGE_SOURCE = {
  source: SOURCES.blsOews,
  checkedAt: CHECKED_AT,
  note: "OEWS May 2025, published May 15, 2026. Values read from O*NET OnLine local wage tables, which republish the BLS figures.",
};
