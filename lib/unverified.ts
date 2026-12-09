/**
 * Everything we could not verify from a public page we actually read.
 *
 * These items are NOT on the site as numbers. They are listed in the README and
 * shown to the site owner as a to-do list. Delete an item only when a real
 * source has been read and the figure has moved into data/incentives.ts or
 * data/costs.ts with its own checkedAt date.
 */

export type UnverifiedItem = {
  id: string;
  area: string;
  what: string;
  why: string;
};

export const UNVERIFIED: UnverifiedItem[] = [
  {
    id: "doe-notice-26-2",
    area: "Federal rules",
    what: "Whether each of the five states has applied DOE Program Notice 26-2, which removes rebates for switching from non-electric equipment.",
    why: "DOE published the notice; state implementation is not stated on the state pages we read. This can change who qualifies for HEAR/HEEHR money.",
  },
  {
    id: "2027-amounts",
    area: "All states",
    what: "2027 amounts for Xcel Energy Colorado, the Colorado heat pump tax credit and the Mass Save basic rebate.",
    why: "These publishers have not posted 2027 amounts. A 2027 install lists the programs but does not count them.",
  },
  {
    id: "tech-sfv",
    area: "California",
    what: "TECH Clean California San Fernando Valley heat pump amounts and ZIP list.",
    why: "A live program, but limited to listed ZIP codes. Not read, so not in the data file.",
  },
  {
    id: "ny-homes",
    area: "New York",
    what: "Any consumer HOMES rebate in New York.",
    why: "No NYSERDA page states a consumer HOMES offer. Multifamily money appears to run through a separate program.",
  },
  {
    id: "ma-hear-launch",
    area: "Massachusetts",
    what: "Launch date and amounts for Massachusetts HEAR and HOMES.",
    why: "The state page still describes planned delivery and says DOE approval is needed before launch.",
  },
  {
    id: "utility-territory",
    area: "All states",
    what: "Which electric or gas utility serves a given ZIP code.",
    why: "We do not bundle a utility territory map. The calculator asks the user to pick their utility from the list a program covers. A ZIP code can have different electric and gas utilities.",
  },
  {
    id: "utility-dual-fuel",
    area: "All states",
    what: "A home with different electric and gas utilities.",
    why: "The calculator asks for one utility. If your electric and gas utilities are different, pick the one named in the rebate you want to check. It does not compare both.",
  },
  {
    id: "stacking",
    area: "All states",
    what: "Whether state, utility and federal rebates can be combined on one project.",
    why: "Stacking rules are in program terms we did not read for every pair. The calculator counts only the largest program in each group and says so.",
  },
  {
    id: "local-rebates",
    area: "All states",
    what: "City and county rebates.",
    why: "Not collected in this version. The data file covers state and large-utility programs only.",
  },
  {
    id: "utility-programs-not-collected",
    area: "All states",
    what: "Rebates from utilities that are not in the utility list.",
    why: "The site covers the named state and large-utility programs. If your utility is not listed, pick Other utility; we do not have its programs.",
  },
  {
    id: "panel-cost",
    area: "Cost model",
    what: "The average cost of an electrical panel and circuit upgrade.",
    why: "One secondary report quotes about $2,400. We did not read the underlying source, so the estimate leaves electrical work out.",
  },
  {
    id: "ductless-model",
    area: "Cost model",
    what: "A ductless and a first-time-install cost model.",
    why: "The base range is for a whole-home ducted replacement. Ductless figures are listed on the data page but not used in the math.",
  },
  {
    id: "construction-price-index",
    area: "Cost model",
    what: "A construction-specific price index for heat pump installations.",
    why: "The model uses the CPI-U all-items index because it is published every month and covers the whole economy. A construction index could track equipment and trade labor more closely; we did not read one that matches this work.",
  },
  {
    id: "ahri",
    area: "Federal",
    what: "Whether an AHRI certificate is required for the 25C credit.",
    why: "The IRS materials we read require CEE efficiency levels and a manufacturer certification, not an AHRI certificate. Moot for 2026 installs because the credit has ended.",
  },
  {
    id: "ami-lookup",
    area: "All states",
    what: "The exact area median income for a ZIP code.",
    why: "AMI comes from HUD tables by county and household size. The site asks the user to pick a tier instead of looking their income up.",
  },
];
