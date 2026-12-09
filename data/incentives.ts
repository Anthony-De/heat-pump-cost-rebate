import type { Source } from "./sources";
import { CHECKED_AT, SOURCES } from "./source-registry";
import type { StateCode } from "./states";
import type { UtilityId } from "./utilities";

/**
 * The single typed incentive file.
 *
 * Later this file can be filled by an adapter over the DSIRE API (NC State
 * University, paid). See lib/dsire.ts. Nothing else on the site should read
 * incentive numbers from anywhere but here.
 *
 * Rules:
 * - `amountLabel` is the publisher's own wording. Do not round it up.
 * - `calculation` is only set where the publisher gives a formula we can
 *   actually apply. Where they publish a cap or a range only, use
 *   { kind: "none" } so the total cannot overstate it.
 * - `status` must be one of the four values. If a program closed, say so.
 * - Year-specific terms live in `yearTerms`. Where a publisher has not posted
 *   an amount for a year, list that year in `amountNotPosted`. Never reuse the
 *   other year's figure.
 * - Utility-specific terms live in `utilityTerms`. A record with `utilities`
 *   applies only to those utility IDs; omit it for statewide programs.
 */

export type IncomeTier = "low" | "moderate" | "above" | "unknown";

export type HeatingFuel =
  | "gas"
  | "oil"
  | "propane"
  | "electric_resistance"
  | "none";

export type IncentiveStatus = "open" | "closed" | "paused" | "not_launched";

/** Years the calculator can price. */
export type InstallYear = 2026 | 2027;

/** Terms that replace the base fields for one install year. */
export type YearTerms = {
  calculation: Calculation;
  amountLabel: string;
  statusNote?: string;
};

/** Terms that replace the base fields for one utility. */
export type UtilityTerms = {
  calculation: Calculation;
  amountLabel?: string;
  statusNote?: string;
};

export type Calculation =
  | { kind: "fixed"; value: number }
  /** Omit `cap` when the publisher states no cap. The project cost still limits it. */
  | { kind: "per_ton"; perTon: number; cap?: number }
  | { kind: "percent"; rate: number; cap: number }
  | { kind: "none" };

/** Which system design a program pays for. */
export type SystemConfig = "whole-home" | "partial";

export type Incentive = {
  id: string;
  name: string;
  /** Who pays. */
  level: "federal" | "state" | "utility";
  state: StateCode | "FED";
  /**
   * Programs in the same group pay for the same measure. Only the largest
   * applicable one is counted in the total, because we cannot verify that
   * they combine.
   */
  group: string;
  measure: "heat_pump";
  /** Publisher wording, shown to the user unchanged. */
  amountLabel: string;
  calculation: Calculation;
  /** Income tiers that can receive this program. */
  incomeTiers: IncomeTier[];
  /** Only applies if the system being replaced uses one of these fuels. */
  requiresDisplacedFuel?: HeatingFuel[];
  /** True if the program needs an existing system to replace. */
  requiresExistingSystem?: boolean;
  /** Set where the program has a different rate for whole-home and partial work. */
  config?: SystemConfig;
  /** Terms for a given install year. A year not listed uses the base fields. */
  yearTerms?: Partial<Record<InstallYear, YearTerms>>;
  /** Utility IDs this program serves. Omit for statewide or federal programs. */
  utilities?: UtilityId[];
  /** Terms for a given utility, applied after the year terms. */
  utilityTerms?: Partial<Record<UtilityId, UtilityTerms>>;
  /** Years where the publisher has not posted an amount. Listed, not counted. */
  amountNotPosted?: InstallYear[];
  /** A second page that supports a figure on this record. */
  extraSources?: Source[];
  /** Override the status badge when the status depends on the state. */
  statusLabel?: string;
  status: IncentiveStatus;
  statusNote?: string;
  /** Who qualifies, in plain words. */
  eligibility: string;
  /** What the money goes toward. */
  pays: string;
  source: Source;
  checkedAt: string;
};

const ALL_TIERS: IncomeTier[] = ["low", "moderate", "above", "unknown"];
const LOW_AND_MODERATE: IncomeTier[] = ["low", "moderate"];

const MA_MASS_SAVE_UTILITIES: UtilityId[] = [
  "ma-berkshire-gas",
  "ma-cape-light",
  "ma-eversource",
  "ma-liberty",
  "ma-national-grid",
  "ma-unitil",
];

const NY_CLEAN_HEAT_UTILITIES: UtilityId[] = [
  "ny-central-hudson",
  "ny-con-edison",
  "ny-national-grid",
  "ny-nyseg",
  "ny-orange-rockland",
  "ny-rge",
];

export const FEDERAL_TAX_CREDIT: Incentive = {
  id: "fed-25c-heat-pump",
  name: "Federal 25C Energy Efficient Home Improvement Credit",
  level: "federal",
  state: "FED",
  group: "fed-25c",
  measure: "heat_pump",
  amountLabel:
    "30% of cost, up to $2,000 per year for heat pumps. No credit for property placed in service after December 31, 2025, so this is $0 for a 2026 or later installation.",
  calculation: { kind: "none" },
  incomeTiers: ALL_TIERS,
  status: "closed",
  statusNote:
    "The One Big Beautiful Bill Act (P.L. 119-21) ended section 25C for property placed in service after Dec 31, 2025. The IRS page now says you can claim the credit for improvements made through December 31, 2025.",
  eligibility:
    "Home in the US used as a residence, existing home, CEE highest efficiency tier (not advanced tier). Nonrefundable. Claimed on Form 5695 for the year the property is placed in service.",
  pays:
    "A credit against federal income tax. It does not reduce the price you pay the installer, and it cannot exceed the tax you owe.",
  source: SOURCES.irs25c,
  checkedAt: CHECKED_AT,
};

export const DOE_HEEHR: Incentive = {
  id: "fed-heehr",
  name: "DOE High-Efficiency Electric Home Rebate (HEEHR, formerly HEAR)",
  level: "federal",
  state: "FED",
  group: "fed-heehr",
  measure: "heat_pump",
  amountLabel:
    "Up to $14,000 per household for efficient electric upgrades. Each state sets the measure amounts and the income tiers; the state cards below show what that state publishes.",
  calculation: { kind: "none" },
  incomeTiers: LOW_AND_MODERATE,
  status: "open",
  statusLabel: "Varies by state",
  statusNote:
    "Money is paid by state programs. It is live in some states only, and some states have closed or paused intake. Each state record below reflects what that state publishes.",
  eligibility:
    "Household income at or below 150% of area median income, in a state that has launched the program. State rules set the rest, including the contractor you must use. Point-of-sale rebate.",
  pays:
    "A discount at the point of sale, through a participating contractor or retailer.",
  source: SOURCES.doeRebates,
  checkedAt: CHECKED_AT,
};

export const INCENTIVES: Incentive[] = [
  FEDERAL_TAX_CREDIT,
  DOE_HEEHR,

  // ---------------------------------------------------------------- New York
  {
    id: "ny-clean-heat-whole-home",
    name: "NYS Clean Heat — cold-climate air source heat pump, whole home",
    level: "utility",
    state: "NY",
    group: "ny-primary",
    measure: "heat_pump",
    amountLabel:
      "Up to $12,000 for Central Hudson, National Grid, NYSEG, Orange & Rockland or RG&E. Up to $10,000 for Con Edison. Disadvantaged Community amounts are higher and vary by utility.",
    calculation: { kind: "fixed", value: 12000 },
    incomeTiers: ALL_TIERS,
    requiresExistingSystem: true,
    utilities: NY_CLEAN_HEAT_UTILITIES,
    utilityTerms: {
      "ny-central-hudson": {
        calculation: { kind: "fixed", value: 12000 },
        amountLabel:
          "Up to $12,000 for Central Hudson customers. The page does not list a separate Disadvantaged Community amount.",
      },
      "ny-con-edison": {
        calculation: { kind: "fixed", value: 10000 },
        amountLabel:
          "Up to $10,000 for Con Edison customers, or up to $11,000 in a Disadvantaged Community. Con Edison deducts the rebate from the installation cost.",
      },
      "ny-national-grid": {
        calculation: { kind: "fixed", value: 12000 },
        amountLabel:
          "Up to $12,000 for National Grid customers, or up to $14,000 in a Disadvantaged Community.",
      },
      "ny-nyseg": {
        calculation: { kind: "fixed", value: 12000 },
        amountLabel:
          "Up to $12,000 for NYSEG customers, or up to $13,000 in a Disadvantaged Community.",
      },
      "ny-orange-rockland": {
        calculation: { kind: "fixed", value: 12000 },
        amountLabel:
          "Up to $12,000 for Orange & Rockland customers, or up to $14,000 in a Disadvantaged Community.",
      },
      "ny-rge": {
        calculation: { kind: "fixed", value: 12000 },
        amountLabel:
          "Up to $12,000 for RG&E customers, or up to $13,000 in a Disadvantaged Community.",
      },
    },
    status: "open",
    eligibility:
      "Residential 1-4 family building. Customer of Central Hudson, Con Edison, National Grid, NYSEG, Orange & Rockland or RG&E. Cold-climate heat pump sized to the full load, installed by a NYS Clean Heat participating contractor.",
    pays: "A rebate from your electric utility, taken off the installation cost or mailed to you.",
    source: SOURCES.nyCleanHeat,
    checkedAt: CHECKED_AT,
  },
  {
    id: "ny-empower-plus-low",
    name: "NYSERDA EmPower+ — low-income",
    level: "state",
    state: "NY",
    group: "ny-primary",
    measure: "heat_pump",
    amountLabel:
      "No-cost energy efficiency improvements capped at $12,000 per project upstate and $14,000 downstate. This calculator uses the lower upstate cap. Additional Sustainable Futures funding can pay up to $10,000 for an air source heat pump.",
    calculation: { kind: "percent", rate: 1, cap: 12000 },
    incomeTiers: ["low"],
    status: "open",
    eligibility:
      "Income-eligible owners and renters of 1-4 family homes. NYSERDA uses its own county income table, not a published AMI percentage. Enrolment in HEAP, SNAP, SSI or TANF also qualifies.",
    pays:
      "A state grant toward the project, delivered through an EmPower+ contractor. The federal HEAR money is delivered inside this program for air sealing, insulation and ventilation ($1,600).",
    source: SOURCES.nyserdaEmPower,
    checkedAt: CHECKED_AT,
  },
  {
    id: "ny-empower-plus-moderate",
    name: "NYSERDA EmPower+ — moderate-income",
    level: "state",
    state: "NY",
    group: "ny-primary",
    measure: "heat_pump",
    amountLabel:
      "50% of the cost of the improvements, capped at $6,000 upstate and $7,000 downstate.",
    calculation: { kind: "percent", rate: 0.5, cap: 6000 },
    incomeTiers: ["moderate"],
    status: "open",
    eligibility:
      "Moderate-income owners and renters of 1-4 family homes. NYSERDA sets the limits by county and household size.",
    pays: "A state grant toward the project, delivered through an EmPower+ contractor.",
    source: SOURCES.nyserdaEmPower,
    checkedAt: CHECKED_AT,
  },

  // -------------------------------------------------------------- California
  {
    id: "ca-heehra-phase-1",
    name: "California HEEHRA (HEAR) Phase I",
    level: "state",
    state: "CA",
    group: "ca-primary",
    measure: "heat_pump",
    amountLabel:
      "Up to $8,000 below 80% AMI, up to $4,000 from 80% to 150% AMI. Phase I is fully reserved as of August 31, 2026, so no new reservations are issued.",
    calculation: { kind: "fixed", value: 8000 },
    incomeTiers: LOW_AND_MODERATE,
    requiresExistingSystem: true,
    status: "closed",
    statusNote:
      "The California Energy Commission says HEEHRA Phase I rebates are fully reserved as of Aug 31, 2026. Phase II has no date.",
    eligibility:
      "Income-qualified owners of a single-family home replacing an existing non-heat-pump heating system, through a TECH-certified, HEEHRA-trained contractor.",
    pays: "A point-of-sale rebate on a heat pump HVAC system.",
    source: SOURCES.cecIra,
    checkedAt: CHECKED_AT,
  },
  {
    id: "ca-homes-ebd",
    name: "California HOMES rebates through EBD Direct Install",
    level: "state",
    state: "CA",
    group: "ca-primary",
    measure: "heat_pump",
    amountLabel:
      "No consumer dollar amount is published. Low-income households get no-cost retrofits through the Equitable Building Decarbonization Direct Install program.",
    calculation: { kind: "none" },
    incomeTiers: ["low"],
    status: "open",
    statusNote:
      "DOE approved HOMES delivery through EBD Direct Install in November 2026. The Pay for Performance part is not open.",
    eligibility:
      "Low-income households in under-resourced communities, through a regional administrator.",
    pays: "Whole-home retrofits at no cost, including heating and cooling.",
    source: SOURCES.cecIra,
    checkedAt: CHECKED_AT,
  },

  // ----------------------------------------------------------- Massachusetts
  {
    id: "ma-masssave-whole-home",
    name: "Mass Save — whole-home air source heat pump rebate",
    level: "utility",
    state: "MA",
    group: "ma-masssave",
    measure: "heat_pump",
    amountLabel:
      "$2,650 per ton, up to $8,500 for systems installed in 2026. Falls to $2,350 per ton, capped at $7,500, for installs on or after January 1, 2027.",
    calculation: { kind: "per_ton", perTon: 2650, cap: 8500 },
    incomeTiers: ALL_TIERS,
    requiresExistingSystem: true,
    config: "whole-home",
    utilities: MA_MASS_SAVE_UTILITIES,
    status: "open",
    eligibility:
      "Heat pump is the sole heating and cooling source. ENERGY STAR cold climate unit on the Mass Save list, installed by a Heat Pump Installer Network contractor, with weatherization and a signed verification form. Electric Sponsor covers oil, propane and electric resistance; gas Sponsor covers natural gas.",
    pays: "A rebate from your Mass Save Sponsor, paid after the work is verified.",
    yearTerms: {
      2027: {
        calculation: { kind: "per_ton", perTon: 2350, cap: 7500 },
        amountLabel:
          "$2,350 per ton, up to $7,500 for systems installed on or after January 1, 2027. The 2026 rate was $2,650 per ton, up to $8,500.",
        statusNote:
          "The 2027 rate is published on the Mass Save page. Eligibility is unchanged.",
      },
    },
    source: SOURCES.massSaveAshp,
    checkedAt: CHECKED_AT,
  },
  {
    id: "ma-masssave-partial-home",
    name: "Mass Save — partial-home air source heat pump rebate",
    level: "utility",
    state: "MA",
    group: "ma-masssave",
    measure: "heat_pump",
    amountLabel:
      "$1,125 per ton, up to $8,500 for systems installed in 2026. Falls to $1,000 per ton, capped at $7,500, for installs on or after January 1, 2027. A $500 weatherization bonus and a $500 sizing bonus can also apply.",
    calculation: { kind: "per_ton", perTon: 1125, cap: 8500 },
    incomeTiers: ALL_TIERS,
    requiresExistingSystem: true,
    config: "partial",
    utilities: MA_MASS_SAVE_UTILITIES,
    status: "open",
    eligibility:
      "An existing boiler or furnace stays in place as backup. An integrated control is required for fossil fuel zones. ENERGY STAR cold climate unit, installed by a Heat Pump Installer Network contractor.",
    pays: "A rebate from your Mass Save Sponsor, paid after the work is verified.",
    yearTerms: {
      2027: {
        calculation: { kind: "per_ton", perTon: 1000, cap: 7500 },
        amountLabel:
          "$1,000 per ton, up to $7,500 for systems installed on or after January 1, 2027. The 2026 rate was $1,125 per ton, up to $8,500.",
        statusNote:
          "The 2027 rate is published on the Mass Save page. Eligibility is unchanged.",
      },
    },
    source: SOURCES.massSaveAshp,
    checkedAt: CHECKED_AT,
  },
  {
    id: "ma-masssave-basic",
    name: "Mass Save — basic heat pump rebate",
    level: "utility",
    state: "MA",
    group: "ma-masssave",
    measure: "heat_pump",
    amountLabel: "$250 per ton, up to $2,500.",
    calculation: { kind: "per_ton", perTon: 250, cap: 2500 },
    incomeTiers: ALL_TIERS,
    requiresExistingSystem: false,
    utilities: MA_MASS_SAVE_UTILITIES,
    amountNotPosted: [2027],
    status: "open",
    eligibility:
      "For heat pumps that do not displace fossil fuel or electric resistance heat, such as replacing an old heat pump or adding a unit to a new space.",
    pays: "A rebate from your Mass Save Sponsor.",
    source: SOURCES.massSaveAshp,
    checkedAt: CHECKED_AT,
  },
  {
    id: "ma-masssave-enhanced",
    name: "Mass Save — income-based enhanced heat pump incentive",
    level: "utility",
    state: "MA",
    group: "ma-masssave",
    measure: "heat_pump",
    amountLabel: "Up to $16,000, or up to no cost through Turnkey Services.",
    calculation: { kind: "fixed", value: 16000 },
    incomeTiers: LOW_AND_MODERATE,
    requiresDisplacedFuel: ["oil", "propane", "electric_resistance"],
    config: "whole-home",
    utilities: MA_MASS_SAVE_UTILITIES,
    status: "open",
    eligibility:
      "Income-qualified households in a 1-4 unit home. For the 2026-27 season the limits are, for example, $53,586 to $71,447 for 1 person and $103,050 to $137,399 for 4 people; below those ranges the no-cost Income Eligible Program applies. Pre-existing fuel must be oil, propane or electric resistance. Homes heated with natural gas are not eligible for enhanced heat pump incentives.",
    pays: "A larger rebate, or a no-cost installation through Turnkey Services.",
    source: SOURCES.massSaveAshp,
    extraSources: [SOURCES.massSaveEnhanced],
    checkedAt: CHECKED_AT,
  },

  // ---------------------------------------------------------------- Colorado
  {
    id: "co-hptc",
    name: "Colorado Heat Pump Tax Credit discount",
    level: "state",
    state: "CO",
    group: "co-hptc",
    measure: "heat_pump",
    amountLabel:
      "$1,000 state tax credit for an air-source heat pump installed in 2026. The contractor must pass at least $333 to you as a discount at installation.",
    calculation: { kind: "fixed", value: 333 },
    incomeTiers: ALL_TIERS,
    amountNotPosted: [2027],
    status: "open",
    eligibility:
      "Any Colorado resident installing an ENERGY STAR heat pump through a Colorado Energy Office registered contractor. Air-source systems must be AHRI matched and must meet at least 80% of annual heating needs.",
    pays:
      "An upfront discount. The contractor claims the credit, so you do not file paperwork.",
    source: SOURCES.coHptc,
    checkedAt: CHECKED_AT,
  },
  {
    id: "co-hear-single-family",
    name: "Colorado HEAR — single-family (closed)",
    level: "state",
    state: "CO",
    group: "co-hear",
    measure: "heat_pump",
    amountLabel:
      "Up to $8,000 for a cold-climate mini-split, or $3,000 for a standard mini-split (100% of cost below 80% AMI, 50% from 80% to 150% AMI). Total cap $14,000. Applications closed August 1, 2026.",
    calculation: { kind: "fixed", value: 8000 },
    incomeTiers: LOW_AND_MODERATE,
    status: "closed",
    statusNote:
      "The Colorado Energy Office accepted applications from November 13, 2025 to August 1, 2026.",
    eligibility: "Income-qualified single-family, condo or manufactured home.",
    pays: "A point-of-sale rebate on qualifying equipment.",
    source: SOURCES.coHear,
    checkedAt: CHECKED_AT,
  },
  {
    id: "co-her-manufactured",
    name: "Colorado HER — manufactured and mobile homes",
    level: "state",
    state: "CO",
    group: "co-hear",
    measure: "heat_pump",
    amountLabel:
      "Not open yet. Expected: 100% of project cost up to $14,000 or $16,000 below 80% AMI; 50% up to $2,000 or $4,000 at 80% AMI and above.",
    calculation: { kind: "none" },
    incomeTiers: ALL_TIERS,
    status: "not_launched",
    statusNote: "The Colorado Energy Office says it anticipates launching this program soon.",
    eligibility: "Households in manufactured or mobile homes. Whole-home projects only.",
    pays: "A rebate based on modeled energy savings.",
    source: SOURCES.coHear,
    checkedAt: CHECKED_AT,
  },

  // ------------------------------------------------------- Colorado utilities
  {
    id: "co-xcel-cold-climate",
    name: "Xcel Energy Colorado — cold-climate heat pump rebate",
    level: "utility",
    state: "CO",
    group: "co-xcel",
    measure: "heat_pump",
    amountLabel:
      "$750 per heating ton at 5°F for a cold-climate air-source heat pump. $1,500 per heating ton with the natural gas bonus. A standard air-source heat pump gets $300 per cooling ton, or $600 with the bonus. A mini-split for one room or an addition gets a flat $500. No published cap; the rebate cannot exceed the invoiced cost. Invoices and installations must be complete by Dec 31, 2026.",
    calculation: { kind: "per_ton", perTon: 750 },
    incomeTiers: ALL_TIERS,
    utilities: ["co-xcel"],
    amountNotPosted: [2027],
    status: "open",
    statusNote:
      "The 2026 sheet is effective Oct 1, 2026. Invoices and installations must be completed by Dec 31, 2026, and applications are accepted through Sept 30, 2027. Xcel has not posted 2027 amounts.",
    eligibility:
      "A residential Xcel Energy electric or natural gas customer in Colorado. The unit must heat and cool, and heat at least 50% of the home. Ducted and mixed-ducted cold-climate units must meet 15.2 SEER2, 10 EER2 and 8.1 HSPF2, with a COP of at least 1.75 at 5°F and at least 70% of rated capacity at 5°F. Non-ducted cold-climate units must meet 16 SEER2, 9 EER2 and 9.5 HSPF2, with the same COP and capacity rules. Use a Trade Partner Network contractor, or apply yourself for a non-ducted unit.",
    pays: "A rebate check, or a discount applied to the contractor's invoice.",
    source: SOURCES.xcelCoSummary,
    extraSources: [SOURCES.xcelCoHeatPumps],
    checkedAt: CHECKED_AT,
  },
  {
    id: "co-xcel-gas-bonus",
    name: "Xcel Energy Colorado — heat pump rebate with natural gas bonus",
    level: "utility",
    state: "CO",
    group: "co-xcel",
    measure: "heat_pump",
    amountLabel:
      "$1,500 per heating ton at 5°F for a cold-climate air-source heat pump. This is the $750 standard rebate plus a $750 bonus. A standard air-source heat pump gets $600 per cooling ton with the bonus. No published cap; the rebate cannot exceed the invoiced cost. Invoices and installations must be complete by Dec 31, 2026.",
    calculation: { kind: "per_ton", perTon: 1500 },
    incomeTiers: ALL_TIERS,
    requiresDisplacedFuel: ["gas"],
    utilities: ["co-xcel"],
    amountNotPosted: [2027],
    status: "open",
    statusNote:
      "Effective Oct 1, 2026. The bonus needs an invoice dated in 2026. Invoices and installations must be completed by Dec 31, 2026, and applications are accepted through Sept 30, 2027. Base rebate plus bonus cannot exceed the invoiced project cost.",
    eligibility:
      "For a home heated with natural gas bought from Xcel Energy. If Xcel does not sell you gas, the standard rate applies. Homes with electric resistance heat do not get the bonus, and Xcel gas-only customers whose electric heat comes from another provider do not qualify.",
    pays: "A rebate check, or a discount applied to the contractor's invoice.",
    source: SOURCES.xcelCoSummary,
    extraSources: [SOURCES.xcelCoHeatPumps],
    checkedAt: CHECKED_AT,
  },

  // ---------------------------------------------------------------- Michigan
  {
    id: "mi-miher-hear",
    name: "MiHER — HEAR heat pump rebate",
    level: "state",
    state: "MI",
    group: "mi-primary",
    measure: "heat_pump",
    amountLabel:
      "Up to $8,000 for heat pump heating and cooling, within a $14,000 total HEAR cap. 100% of cost at or below 80% AMI, 50% of cost from 81% to 150% AMI.",
    calculation: { kind: "fixed", value: 8000 },
    incomeTiers: LOW_AND_MODERATE,
    status: "paused",
    statusNote:
      "New income-qualified applications are temporarily unavailable in the Detroit, Warren, Grand Rapids, Lansing and Kalamazoo districts while EGLE reviews applications and funding capacity.",
    eligibility:
      "Michigan homeowners with income at or below 150% of area median income, using a MiHER registered contractor. Primary residence only.",
    pays: "A rebate paid to the contractor, so the discount comes off your project.",
    source: SOURCES.miHerStatus,
    checkedAt: CHECKED_AT,
  },
  {
    id: "mi-miher-homes",
    name: "MiHER — HOMES rebate",
    level: "state",
    state: "MI",
    group: "mi-primary",
    measure: "heat_pump",
    amountLabel:
      "Up to $20,000 per resident. The amount depends on the modeled energy savings of the whole-home project.",
    calculation: { kind: "none" },
    incomeTiers: ALL_TIERS,
    status: "paused",
    statusNote:
      "Same district suspension as HEAR. Available through a MiHER registered contractor.",
    eligibility:
      "Whole-home projects with at least 20% modeled savings, including heat pumps, insulation and air sealing.",
    pays: "A rebate based on modeled energy savings.",
    source: SOURCES.miHer,
    checkedAt: CHECKED_AT,
  },
  {
    id: "mi-consumers-heat-pump",
    name: "Consumers Energy — heat pump rebate",
    level: "utility",
    state: "MI",
    group: "mi-primary",
    measure: "heat_pump",
    amountLabel:
      "Air-source heat pump $300 (SEER2 15.2 to 15.99 or higher). Ductless mini-split $350. Ground-source heat pump $200 to $300.",
    calculation: { kind: "fixed", value: 300 },
    incomeTiers: ALL_TIERS,
    utilities: ["mi-consumers"],
    status: "open",
    eligibility:
      "Consumers Energy residential customers. Equipment must meet the listed efficiency levels and be installed by a participating contractor, who files the paperwork for you.",
    pays: "A rebate check, mailed about six to eight weeks after the work.",
    source: SOURCES.consumersEnergy,
    checkedAt: CHECKED_AT,
  },
  {
    id: "mi-dte-heat-pump",
    name: "DTE Energy — heat pump rebate",
    level: "utility",
    state: "MI",
    group: "mi-primary",
    measure: "heat_pump",
    amountLabel:
      "Cold-climate air source heat pump $900 to $1,200. Standard air source heat pump $150 to $500. Ductless mini-split $700 to $1,000.",
    calculation: { kind: "fixed", value: 1200 },
    incomeTiers: ALL_TIERS,
    requiresDisplacedFuel: ["electric_resistance"],
    requiresExistingSystem: true,
    utilities: ["mi-dte"],
    status: "open",
    eligibility:
      "DTE residential electric customers replacing electric heating. Single-family home, not new construction, participating contractor. Funds are first come, first served.",
    pays: "A rebate check, mailed after the contractor applies.",
    source: SOURCES.dte,
    checkedAt: CHECKED_AT,
  },
];

/** All programs for a state, including federal ones that can apply there. */
export function incentivesForState(state: StateCode): Incentive[] {
  return INCENTIVES.filter((i) => i.state === state || i.state === "FED");
}

export const DATA_LAST_CHECKED = CHECKED_AT;
