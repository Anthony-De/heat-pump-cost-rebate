/**
 * Adapter layer for a future DSIRE API swap.
 *
 * DSIRE is run by the NC Clean Energy Technology Center at NC State. It is a
 * paid subscription with JSON output and ZIP matching for all 50 states. We do
 * not call it and we do not have a key. This file only defines the shape a
 * remote source must return, so the rest of the site does not need to change
 * when the owner buys a key.
 *
 * HOW TO USE IT LATER
 * 1. Add the API base URL and key as build-time environment variables. Because
 *    this site is a static export, fetch at BUILD time (for example in a script
 *    that writes a JSON file), not in the browser. Never ship the key.
 * 2. Implement `fetchIncentives` to call the API for a state or ZIP and map
 *    each record through `toIncentive`.
 * 3. Replace the export of INCENTIVES in data/incentives.ts with the generated
 *    file. Keep `source` and `checkedAt` on every record.
 * 4. Keep the local file as a fallback and keep the five hand-checked states
 *    for comparison until the DSIRE records match.
 */

import type {
  HeatingFuel,
  Incentive,
  IncentiveStatus,
  IncomeTier,
} from "@/data/incentives";
import type { StateCode } from "@/data/states";

/** Minimal shape we expect from a remote provider. Field names are ours. */
export type DsireRecord = {
  id: string;
  name: string;
  state: string;
  level: "federal" | "state" | "utility" | "local";
  /** Human wording of the amount. */
  amountLabel: string;
  amountMax?: number;
  amountPerTon?: number;
  percentOfCost?: number;
  incomeTiers?: string[];
  fuels?: string[];
  status?: string;
  eligibility?: string;
  programUrl: string;
  /** ISO date the provider says the record was verified. */
  lastVerified: string;
  group?: string;
};

export interface IncentiveProvider {
  readonly id: "dsire";
  fetchIncentives(input: { state: StateCode } | { zip: string }): Promise<DsireRecord[]>;
}

const TIER_MAP: Record<string, IncomeTier> = {
  "80": "low",
  "150": "moderate",
  low: "low",
  moderate: "moderate",
};

const FUEL_MAP: Record<string, HeatingFuel> = {
  gas: "gas",
  natural_gas: "gas",
  oil: "oil",
  propane: "propane",
  electric_resistance: "electric_resistance",
};

const STATUS_MAP: Record<string, IncentiveStatus> = {
  open: "open",
  active: "open",
  closed: "closed",
  expired: "closed",
  paused: "paused",
  pending: "not_launched",
};

/**
 * Map one remote record onto the site's Incentive type. Unmapped values fall
 * back to the safest choice: no calculation, and "not_launched" status when the
 * provider gives no status we understand.
 */
export function toIncentive(record: DsireRecord): Incentive {
  const calculation: Incentive["calculation"] =
    typeof record.amountPerTon === "number"
      ? { kind: "per_ton", perTon: record.amountPerTon, cap: record.amountMax ?? Infinity }
      : typeof record.percentOfCost === "number"
        ? { kind: "percent", rate: record.percentOfCost, cap: record.amountMax ?? Infinity }
        : typeof record.amountMax === "number"
          ? { kind: "fixed", value: record.amountMax }
          : { kind: "none" };

  const tiers = (record.incomeTiers ?? [])
    .map((t) => TIER_MAP[t.toLowerCase()])
    .filter((t): t is IncomeTier => Boolean(t));

  return {
    id: `dsire-${record.id}`,
    name: record.name,
    level: record.level === "local" ? "state" : record.level,
    state: record.state as StateCode,
    group: record.group ?? `dsire-${record.state}`,
    measure: "heat_pump",
    amountLabel: record.amountLabel,
    calculation,
    incomeTiers: tiers.length > 0 ? tiers : ["low", "moderate", "above", "unknown"],
    requiresDisplacedFuel: (record.fuels ?? [])
      .map((f) => FUEL_MAP[f.toLowerCase()])
      .filter((f): f is HeatingFuel => Boolean(f)),
    status: STATUS_MAP[(record.status ?? "").toLowerCase()] ?? "not_launched",
    eligibility: record.eligibility ?? "",
    pays: "See the program page.",
    source: { name: "DSIRE (NC Clean Energy Technology Center)", url: record.programUrl },
    checkedAt: record.lastVerified,
  };
}

/**
 * Not implemented on purpose: the owner has no DSIRE key yet.
 * Throw instead of returning fixture data, so nothing fake can reach the site.
 */
export function createDsireProvider(): IncentiveProvider {
  return {
    id: "dsire",
    async fetchIncentives() {
      throw new Error(
        "DSIRE is not connected. Add the key at build time, then implement this adapter. See README.",
      );
    },
  };
}
