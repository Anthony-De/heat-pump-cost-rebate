import { CHECKED_AT, SOURCES } from "./source-registry";

/**
 * Installed-cost model.
 *
 * Base range comes from NEEP's Northeast market assessment (Table 8), which
 * reports installed costs for whole-home centrally ducted air-source heat pumps
 * in existing homes, normalized to 2024 dollars. The model adjusts that base to
 * October 2026 dollars with the CPI-U (see COST_MODEL.priceIndex). It is the most recent
 * published range we could read that matches a real replacement project.
 *
 * This is an ESTIMATE, never a quote. See /heat-pump-cost-data for every number
 * and its source.
 */

/**
 * CPI-U, all items, U.S. city average, not seasonally adjusted (series
 * CUUR0000SA0). The 2024 annual average is the base year for NEEP's 2024
 * dollars. October 2026 was the latest month published when we checked.
 */
const PRICE_INDEX = {
  seriesId: "CUUR0000SA0",
  basePeriod: "2024 annual average",
  baseIndex: 313.689,
  currentPeriod: "October 2026",
  currentIndex: 337.511,
  factor: 337.511 / 313.689,
  source: SOURCES.blsCpi,
  checkedAt: CHECKED_AT,
} as const;

export const COST_MODEL = {
  /** Reference system size that the base range describes. */
  referenceTons: 3,
  currency: "USD" as const,
  priceYear: 2024,
  /** Converts the 2024 base range to October 2026 dollars. */
  priceIndex: PRICE_INDEX,
  /** NEEP Table 8, whole-home centrally ducted HP only (existing homes). */
  baseLow: 12000,
  baseAverage: 20000,
  baseHigh: 28000,
  /**
   * Share of an installed project that is installation labor. From the
   * Massachusetts invoice study: $1,837 labor of $6,560 total per ton = 28%.
   * Only this share is moved by the local wage index.
   */
  laborShare: 0.28,
  /**
   * Square feet per ton used to turn a house size into a system size.
   * DOE describes one ton per 400 to 500 sq ft as a common estimate, and says
   * an efficient house can need one ton per 800 to 1,000 sq ft. We use the
   * cautious end of the common estimate. This is NOT a load calculation.
   * 12,000 BTU = 1 ton.
   */
  sqftPerTon: 500,
  /** Smallest and largest sizes the model is built for. */
  minTons: 1.5,
  modelledMaxTons: 6,
  checkedAt: CHECKED_AT,
  sources: {
    base: SOURCES.neep,
    laborShare: SOURCES.maInvoice,
    sizing: SOURCES.doeSizing,
  },
} as const;

/** Published installed-cost anchors shown on the data page. */
export const COST_ANCHORS = [
  {
    label: "Whole-home centrally ducted heat pump, existing home",
    low: 12000,
    typicalLow: 18000,
    typicalHigh: 22000,
    high: 28000,
    unit: "per home, 2024 USD",
    note: "The base range used by this calculator. Northeast projects. The model adjusts it to October 2026 dollars with the CPI-U.",
    source: SOURCES.neep,
    checkedAt: CHECKED_AT,
  },
  {
    label: "Whole-home ductless heat pump, existing home",
    low: 10000,
    typicalLow: 14000,
    typicalHigh: 20000,
    high: 26000,
    unit: "per home, 2024 USD",
    note: "Not used in the model yet: this calculator covers ducted systems.",
    source: SOURCES.neep,
    checkedAt: CHECKED_AT,
  },
  {
    label: "Single-zone ductless heat pump",
    low: 5000,
    typicalLow: 7000,
    typicalHigh: 8000,
    high: 10000,
    unit: "per home, 2024 USD",
    note: "Not used in the model yet.",
    source: SOURCES.neep,
    checkedAt: CHECKED_AT,
  },
  {
    label: "Centrally ducted air-source heat pump, actual paid invoices",
    low: null,
    typicalLow: null,
    typicalHigh: null,
    high: null,
    unit: "6,560 USD per ton, Jan 2024 USD",
    note: "Equipment 59%, installation labor 28%, wiring and other 13%.",
    source: SOURCES.maInvoice,
    checkedAt: CHECKED_AT,
  },
  {
    label: "House size to system size conversion",
    low: null,
    typicalLow: null,
    typicalHigh: null,
    high: null,
    unit: "500 sq ft per ton",
    note: "DOE calls one ton per 400 to 500 sq ft a common estimate, and notes that an efficient house can need 800 to 1,000 sq ft per ton. We use 500. A contractor must do a load calculation.",
    source: SOURCES.doeSizing,
    checkedAt: CHECKED_AT,
  },
  {
    label: "Added or replaced ductwork",
    low: null,
    typicalLow: null,
    typicalHigh: null,
    high: null,
    unit: "4,500 USD average, added to the project",
    note: "Quoted by NEEP from the NESCAUM cost study. Not included in the estimate.",
    source: SOURCES.neep,
    checkedAt: CHECKED_AT,
  },
] as const;

/** Round to half-ton steps, the way equipment is sold. Never caps the size. */
export function roundTons(tons: number): number {
  return Math.round(tons * 2) / 2;
}

/** Convert floor area to tons with the 500 sq ft rule of thumb. */
export function tonsFromSqft(sqft: number): number {
  return roundTons(sqft / COST_MODEL.sqftPerTon);
}

/**
 * Plain-words warning when the requested size is outside the published cost
 * range. The estimate still uses the real size; it is never capped.
 */
export function sizeWarning(tons: number): string | null {
  if (tons > COST_MODEL.modelledMaxTons) {
    return `You asked for ${tons} tons. Our model is built for ${COST_MODEL.minTons} to ${COST_MODEL.modelledMaxTons} tons. We scaled the price up in a straight line, so this is an extrapolation and the real price may be higher. Get quotes for a system this size.`;
  }
  if (tons < COST_MODEL.minTons) {
    return `You asked for ${tons} tons. Our model is built for ${COST_MODEL.minTons} to ${COST_MODEL.modelledMaxTons} tons and covers whole-home ducted systems. We scaled the price down in a straight line, so treat this figure as a rough guide only.`;
  }
  return null;
}
