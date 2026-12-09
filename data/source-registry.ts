import type { Source } from "./sources";

/** The date every source in this file was last read. */
export const CHECKED_AT = "2026-12-09";

export const SOURCES = {
  irs25c: {
    name: "IRS — Energy Efficient Home Improvement Credit (25C)",
    url: "https://www.irs.gov/credits-deductions/energy-efficient-home-improvement-credit",
  },
  irsObbb: {
    name: "IRS — FAQs for modifications under P.L. 119-21 (OBBB)",
    url: "https://www.irs.gov/newsroom/faqs-for-modification-of-sections-25c-25d-25e-30c-30d-45l-45w-and-179d-under-public-law-119-21-139-stat-72-july-4-2025-commonly-known-as-the-one-big-beautiful-bill-obbb",
  },
  doeRebates: {
    name: "US Department of Energy — Home Energy Rebates Program",
    url: "https://www.energy.gov/cmei/scep/home-energy-rebates-program",
  },
  neep: {
    name: "NEEP — Northeast High-Performance HVAC Market Assessment (Table 8)",
    url: "https://neep.org/sites/default/files/media-files/neep_ne_high_performance_hvac_market_assessment_final__0.pdf",
  },
  maInvoice: {
    name: "Massachusetts EEAC — Residential Heat Pump Invoice Cost Analysis (Table 38)",
    url: "https://ma-eeac.org/wp-content/uploads/MA23X14-B-RHPINV-Residential-Heat-Pump-Invoice-Cost-Study-Web.pdf",
  },
  blsOews: {
    name: "US Bureau of Labor Statistics — OEWS May 2025, SOC 49-9021 (via O*NET OnLine)",
    url: "https://www.bls.gov/oes/",
  },
  blsCpi: {
    name: "US Bureau of Labor Statistics — CPI-U, all items (CUUR0000SA0), 2024 annual average and October 2026",
    url: "https://data.bls.gov/timeseries/CUUR0000SA0?output_view=data&include_graphs=false&years_option=specific_years&from_year=2024&to_year=2026&annualAveragesRequested=true",
  },
  nyCleanHeat: {
    name: "NYS Clean Heat — All Rebate Programs",
    url: "https://cleanheat.ny.gov/all-rebates",
  },
  nyserdaEmPower: {
    name: "NYSERDA — EmPower+",
    url: "https://www.nyserda.ny.gov/All-Programs/EmPower-New-York-Program",
  },
  massSaveAshp: {
    name: "Mass Save — Air source heat pumps",
    url: "https://www.masssave.com/en/Rebates-and-Incentives/residential/air-source-heat-pumps",
  },
  massSaveEnhanced: {
    name: "Mass Save — Enhanced residential offers (income limits)",
    url: "https://www.masssave.com/en/Rebates-and-Incentives/enhanced-residential-offers",
  },
  cecIra: {
    name: "California Energy Commission — IRA Residential Energy Rebate Programs",
    url: "https://www.energy.ca.gov/programs-and-topics/programs/inflation-reduction-act-residential-energy-rebate-programs",
  },
  coHptc: {
    name: "Colorado Energy Office — Heat Pump Tax Credits",
    url: "https://energyoffice.colorado.gov/hptc",
  },
  xcelCoSummary: {
    name: "Xcel Energy — 2026 Rebate Summary, Colorado residential (effective Oct 1, 2026)",
    url: "https://xcelnew.my.salesforce.com/sfc/p/1U0000011ttV/a/R300000VaKHh/LOhy1LXjBUFmC3Wtx5nXUMWKdLrID1qbswR8JUCuM8Q",
  },
  xcelCoHeatPumps: {
    name: "Xcel Energy — Heat Pumps, Colorado residential",
    url: "https://co.my.xcelenergy.com/s/residential/heating-cooling/heat-pumps",
  },
  coHear: {
    name: "Colorado Energy Office — Home Energy Rebate Program, Single-Family",
    url: "https://energyoffice.colorado.gov/home-energy-rebates-single-family",
  },
  miHer: {
    name: "Michigan EGLE — Home Energy Rebates (MiHER), Residents",
    url: "https://www.michigan.gov/egle/about/organization/materials-management/energy/rfps-loans/home-energy-rebate-programs/communities",
  },
  miHerStatus: {
    name: "Michigan EGLE — Home Energy Rebates (MiHER), program status",
    url: "https://www.michigan.gov/egle/about/organization/materials-management/energy/rfps-loans/home-energy-rebate-programs",
  },
  dte: {
    name: "DTE Energy — Air conditioners and heat pump rebates",
    url: "https://www.dteenergy.com/us/en/residential/save-money-energy/rebates-and-offers/air-conditioners.html",
  },
  consumersEnergy: {
    name: "Consumers Energy — Heating and Cooling Rebates",
    url: "https://www.consumersenergy.com/residential/savings-and-clean-energy/rebates/heating-and-cooling",
  },
  doeSizing: {
    name: "US Department of Energy — Consumer Guide to Home Heating and Cooling",
    url: "https://www.energy.gov/sites/default/files/2021-08/ES-HomeHeatingandCooling_081221.pdf",
  },
} satisfies Record<string, Source>;
