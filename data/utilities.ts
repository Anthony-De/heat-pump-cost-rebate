import type { StateCode } from "./states";

/**
 * Utility choices for programs that belong to one company or one Mass Save
 * Sponsor. "Other utility" and "I am not sure" are form options, not records.
 *
 * Sources: Mass Save's "Serving Customers of" list (Berkshire Gas, Cape Light
 * Compact, Eversource, Liberty, National Grid, Unitil); the six electric
 * utilities named in the NYS Clean Heat heat pump record (National Fuel Gas is
 * a sponsor but is not listed for this rebate); Xcel Energy, Consumers Energy
 * and DTE Energy pages.
 */
export type Utility = {
  id: string;
  name: string;
  state: StateCode;
};

export const UTILITIES = [
  { id: "co-xcel", name: "Xcel Energy", state: "CO" },
  { id: "ny-central-hudson", name: "Central Hudson Gas & Electric", state: "NY" },
  { id: "ny-con-edison", name: "Con Edison", state: "NY" },
  { id: "ny-national-grid", name: "National Grid", state: "NY" },
  { id: "ny-nyseg", name: "NYSEG", state: "NY" },
  { id: "ny-orange-rockland", name: "Orange & Rockland", state: "NY" },
  { id: "ny-rge", name: "RG&E", state: "NY" },
  { id: "mi-consumers", name: "Consumers Energy", state: "MI" },
  { id: "mi-dte", name: "DTE Energy", state: "MI" },
  { id: "ma-berkshire-gas", name: "Berkshire Gas", state: "MA" },
  { id: "ma-cape-light", name: "Cape Light Compact", state: "MA" },
  { id: "ma-eversource", name: "Eversource", state: "MA" },
  { id: "ma-liberty", name: "Liberty", state: "MA" },
  { id: "ma-national-grid", name: "National Grid", state: "MA" },
  { id: "ma-unitil", name: "Unitil", state: "MA" },
] as const satisfies readonly Utility[];

export type UtilityId = (typeof UTILITIES)[number]["id"];

export function utilitiesForState(state: StateCode): Utility[] {
  return UTILITIES.filter((utility) => utility.state === state);
}

export function utilityName(id: string): string | undefined {
  return UTILITIES.find((utility) => utility.id === id)?.name;
}
