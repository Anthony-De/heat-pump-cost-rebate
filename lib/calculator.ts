import { COST_MODEL } from "@/data/costs";
import type {
  Incentive,
  IncomeTier,
  HeatingFuel,
  InstallYear,
  SystemConfig,
} from "@/data/incentives";
import { incentivesForState } from "@/data/incentives";
import { NATIONAL_WAGE, type StateCode, type WageArea } from "@/data/states";
import type { UtilityId } from "@/data/utilities";

export type CostStep = {
  key: string;
  label: string;
  detail: string;
  low: number;
  average: number;
  high: number;
};

export type CostEstimate = {
  tons: number;
  wageArea: WageArea;
  wageIndex: number;
  laborShare: number;
  steps: CostStep[];
  low: number;
  average: number;
  high: number;
};

export type AppliedIncentive = {
  incentive: Incentive;
  amount: number;
};

export type IncentiveOutcome = {
  counted: AppliedIncentive[];
  /** Same exclusive group, lower value: listed, not added. */
  alternatives: AppliedIncentive[];
  /** Closed, paused or not launched. */
  unavailable: { incentive: Incentive; reason: string }[];
  /** Income-qualified programs the user may want to check. */
  needsIncome: Incentive[];
  /** Applies, but the user has not picked the utility that serves the home. */
  needsUtility: Incentive[];
  /** Applies to the state but not to this project (fuel or system rules). */
  notForProject: { incentive: Incentive; reason: string }[];
  /** The program applies, but the publisher has not posted an amount for this year. */
  amountNotPosted: Incentive[];
  total: number;
};

export type CalcInput = {
  state: StateCode;
  zip: string;
  tons: number;
  fuel: HeatingFuel;
  replacing: boolean;
  income: IncomeTier;
  /** Whole-home, partial with the old system kept, or not sure yet. */
  config: SystemConfig | "unsure";
  /** Year of installation. Rebate amounts can change on January 1. */
  installYear: InstallYear;
  /** Utility ID, "other", "unsure", or "" when the user did not answer. */
  utility: string;
};

function roundTo100(n: number): number {
  return Math.round(n / 100) * 100;
}

/**
 * Installed cost estimate.
 *
 * low/average/high = published base range x CPI-U factor x (tons / reference
 * tons) x labor factor. The labor factor moves only the labor share of the
 * project, by the ratio of the local median wage to the national median wage.
 */
export function estimateCost(tons: number, wageArea: WageArea): CostEstimate {
  const sizeFactor = tons / COST_MODEL.referenceTons;
  const wageIndex = wageArea.medianAnnual / NATIONAL_WAGE.medianAnnual;
  const laborFactor =
    1 - COST_MODEL.laborShare + COST_MODEL.laborShare * wageIndex;

  const baseLow = COST_MODEL.baseLow;
  const baseAverage = COST_MODEL.baseAverage;
  const baseHigh = COST_MODEL.baseHigh;
  const priceFactor = COST_MODEL.priceIndex.factor;
  const adjustedLow = baseLow * priceFactor;
  const adjustedAverage = baseAverage * priceFactor;
  const adjustedHigh = baseHigh * priceFactor;

  const sizedLow = adjustedLow * sizeFactor;
  const sizedAverage = adjustedAverage * sizeFactor;
  const sizedHigh = adjustedHigh * sizeFactor;

  const low = roundTo100(sizedLow * laborFactor);
  const average = roundTo100(sizedAverage * laborFactor);
  const high = roundTo100(sizedHigh * laborFactor);

  return {
    tons,
    wageArea,
    wageIndex,
    laborShare: COST_MODEL.laborShare,
    low,
    average,
    high,
    steps: [
      {
        key: "base",
        label: "Published base range for a whole-home ducted system",
        detail: `Low $${baseLow.toLocaleString("en-US")}, average $${baseAverage.toLocaleString(
          "en-US",
        )}, high $${baseHigh.toLocaleString(
          "en-US",
        )} for a ducted replacement in an existing home. NEEP market data, 2024 dollars. We use it at a ${COST_MODEL.referenceTons}-ton reference size.`,
        low: baseLow,
        average: baseAverage,
        high: baseHigh,
      },
      {
        key: "price",
        label: `Price adjustment to ${COST_MODEL.priceIndex.currentPeriod}`,
        detail: `${COST_MODEL.priceIndex.basePeriod} CPI-U ${COST_MODEL.priceIndex.baseIndex} to ${COST_MODEL.priceIndex.currentPeriod} ${COST_MODEL.priceIndex.currentIndex} = ${priceFactor.toFixed(3)}x. Values are rounded to $100. US Bureau of Labor Statistics series ${COST_MODEL.priceIndex.seriesId}, all items, not seasonally adjusted.`,
        low: roundTo100(adjustedLow),
        average: roundTo100(adjustedAverage),
        high: roundTo100(adjustedHigh),
      },
      {
        key: "size",
        label: `Size adjustment for a ${tons}-ton system`,
        detail: `${tons} tons / ${COST_MODEL.referenceTons} reference tons = ${sizeFactor.toFixed(2)}x. ${
          tons > COST_MODEL.modelledMaxTons
            ? `This is above the ${COST_MODEL.modelledMaxTons}-ton top of the published data, so the scaling is an extrapolation.`
            : tons < COST_MODEL.minTons
              ? `This is below the ${COST_MODEL.minTons}-ton bottom of the published data, so the scaling is an extrapolation.`
              : "Assumes cost scales with capacity."
        }`,
        low: roundTo100(sizedLow),
        average: roundTo100(sizedAverage),
        high: roundTo100(sizedHigh),
      },
      {
        key: "labor",
        label: "Local labor adjustment",
        detail: `Installer median wage (BLS OEWS, May 2025) $${wageArea.medianAnnual.toLocaleString(
          "en-US",
        )} vs national $${NATIONAL_WAGE.medianAnnual.toLocaleString("en-US")} = ${wageIndex.toFixed(
          2,
        )}x. Labor is ${Math.round(
          COST_MODEL.laborShare * 100,
        )}% of the project, so the total moves by ${laborFactor.toFixed(2)}x.`,
        low,
        average,
        high,
      },
    ],
  };
}

function amountFor(
  calc: Incentive["calculation"],
  tons: number,
  installedCost: number,
): number {
  switch (calc.kind) {
    case "fixed":
      return Math.min(calc.value, installedCost);
    case "per_ton":
      return Math.min(calc.perTon * tons, calc.cap ?? Infinity, installedCost);
    case "percent":
      return Math.min(calc.rate * installedCost, calc.cap, installedCost);
    case "none":
      return 0;
  }
}

function statusReason(incentive: Incentive): string {
  switch (incentive.status) {
    case "closed":
      return "Closed to new applications.";
    case "paused":
      return "Paused or partly suspended.";
    case "not_launched":
      return "Not launched yet.";
    default:
      return "Open.";
  }
}

/**
 * Work out which programs apply, and pick one program per exclusive group.
 * Only open programs with a figure we can calculate enter the total.
 */
export function applyIncentives(
  input: CalcInput,
  installedCost: number,
): IncentiveOutcome {
  // Only state and utility records enter the math. Federal programs are shown
  // separately, and the DOE rebate is delivered through the state record.
  const programs = incentivesForState(input.state).filter(
    (i) => i.state === input.state,
  );

  const counted: AppliedIncentive[] = [];
  const alternatives: AppliedIncentive[] = [];
  const unavailable: { incentive: Incentive; reason: string }[] = [];
  const needsIncome: Incentive[] = [];
  const needsUtility: Incentive[] = [];
  const notForProject: { incentive: Incentive; reason: string }[] = [];
  const amountNotPosted: Incentive[] = [];

  const byGroup = new Map<string, AppliedIncentive[]>();

  for (const base of programs) {
    const yearTerms = base.yearTerms?.[input.installYear];
    const withYear: Incentive = yearTerms
      ? {
          ...base,
          calculation: yearTerms.calculation,
          amountLabel: yearTerms.amountLabel,
          statusNote: yearTerms.statusNote ?? base.statusNote,
        }
      : base;
    const utilityTerms = base.utilityTerms?.[input.utility as UtilityId];
    const incentive: Incentive = utilityTerms
      ? {
          ...withYear,
          calculation: utilityTerms.calculation,
          amountLabel: utilityTerms.amountLabel ?? withYear.amountLabel,
          statusNote: utilityTerms.statusNote ?? withYear.statusNote,
        }
      : withYear;

    if (incentive.status !== "open") {
      unavailable.push({
        incentive,
        reason: `${statusReason(incentive)} ${incentive.statusNote ?? ""}`.trim(),
      });
      continue;
    }

    if (
      incentive.incomeTiers.length < 4 &&
      !incentive.incomeTiers.includes(input.income)
    ) {
      if (input.income === "unknown") {
        needsIncome.push(incentive);
      } else {
        notForProject.push({
          incentive,
          reason: "Your income tier is outside this program's limits.",
        });
      }
      continue;
    }

    if (incentive.requiresExistingSystem && !input.replacing) {
      notForProject.push({
        incentive,
        reason: "Requires an existing system to replace.",
      });
      continue;
    }

    if (incentive.config) {
      // When the design is unknown we use the lower, partial-home rate.
      const wanted = input.config === "unsure" ? "partial" : input.config;
      if (incentive.config !== wanted) {
        notForProject.push({
          incentive,
          reason:
            incentive.config === "whole-home"
              ? "Only for a whole-home system where the heat pump is the only heat source."
              : "Only for projects that keep the old system as backup.",
        });
        continue;
      }
    }

    if (incentive.requiresDisplacedFuel) {
      if (!input.replacing) {
        notForProject.push({
          incentive,
          reason: `Requires replacing an existing ${incentive.requiresDisplacedFuel
            .map(fuelLabel)
            .join(" or ")} system.`,
        });
        continue;
      }
      if (!incentive.requiresDisplacedFuel.includes(input.fuel)) {
        notForProject.push({
          incentive,
          reason: `Only for homes now heated with ${incentive.requiresDisplacedFuel
            .map(fuelLabel)
            .join(" or ")}.`,
        });
        continue;
      }
    }

    if (base.amountNotPosted?.includes(input.installYear)) {
      amountNotPosted.push(incentive);
      continue;
    }

    if (incentive.utilities) {
      if (!input.utility || input.utility === "unsure") {
        needsUtility.push(incentive);
        continue;
      }
      if (
        input.utility === "other" ||
        !incentive.utilities.some((utility) => utility === input.utility)
      ) {
        notForProject.push({
          incentive,
          reason: "Your selected utility is not this program's utility.",
        });
        continue;
      }
    }

    const amount = amountFor(incentive.calculation, input.tons, installedCost);
    if (amount <= 0) {
      notForProject.push({
        incentive,
        reason: "This program publishes no amount we can calculate.",
      });
      continue;
    }

    const entry = { incentive, amount };
    const group = byGroup.get(incentive.group) ?? [];
    group.push(entry);
    byGroup.set(incentive.group, group);
  }

  for (const group of byGroup.values()) {
    group.sort((a, b) => b.amount - a.amount);
    counted.push(group[0]);
    alternatives.push(...group.slice(1));
  }

  const total = counted.reduce((sum, item) => sum + item.amount, 0);

  return {
    counted,
    alternatives,
    unavailable,
    needsIncome,
    needsUtility,
    notForProject,
    amountNotPosted,
    total,
  };
}

export function fuelLabel(fuel: HeatingFuel): string {
  switch (fuel) {
    case "gas":
      return "natural gas";
    case "oil":
      return "oil";
    case "propane":
      return "propane";
    case "electric_resistance":
      return "electric resistance";
    case "none":
      return "no existing system";
  }
}

export function tierLabel(tier: IncomeTier): string {
  switch (tier) {
    case "low":
      return "below 80% of area median income";
    case "moderate":
      return "80% to 150% of area median income";
    case "above":
      return "above 150% of area median income";
    case "unknown":
      return "not stated";
  }
}
