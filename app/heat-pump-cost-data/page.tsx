import type { Metadata } from "next";
import Link from "next/link";
import { SourceLine } from "@/components/SourceLine";
import { COST_ANCHORS, COST_MODEL } from "@/data/costs";
import { INCENTIVES, DATA_LAST_CHECKED } from "@/data/incentives";
import { NATIONAL_WAGE, WAGE_AREAS } from "@/data/states";
import { formatCheckedDate, usd } from "@/data/sources";
import { UTILITIES, utilityName, utilitiesForState } from "@/data/utilities";
import { UNVERIFIED } from "@/lib/unverified";
import { COVERAGE_LABEL } from "@/lib/zip";

export const metadata: Metadata = {
  title: "Heat Pump Cost Data and Sources",
  description:
    "The national heat pump cost ranges, installer wage data and rebate figures used on this site, each with a source link and the date checked.",
};

function wageIndex(median: number): string {
  return `${(median / NATIONAL_WAGE.medianAnnual).toFixed(2)}x`;
}

const UTILITY_STATES = Array.from(
  new Set(UTILITIES.map((utility) => utility.state)),
);

export default function CostDataPage() {
  const wageAreas = Object.values(WAGE_AREAS);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Heat pump cost data
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-700 sm:text-base">
          Every number the calculator uses, with the page it came from and the date
          we read it. If a figure is not here, we do not use it.
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          All sources re-checked {formatCheckedDate(DATA_LAST_CHECKED)}. Coverage:{" "}
          {COVERAGE_LABEL}.
        </p>
      </header>

      <section aria-labelledby="cost-heading">
        <h2 id="cost-heading" className="text-xl font-bold">
          Installed cost ranges
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-neutral-700">
          The model starts from the first row, published in 2024 dollars. It
          adjusts that row to {COST_MODEL.priceIndex.currentPeriod} dollars with the CPI-U,
          then scales it. The other rows are published cross-checks, or published
          extras we do not add to the estimate. On a phone, scroll each table
          sideways to see every column.
        </p>
        <div className="mt-3 overflow-x-auto rounded-xl border border-[var(--color-line)] bg-white">
          <table className="w-full min-w-[52rem] border-collapse text-sm">
            <caption className="sr-only">
              Published installed cost ranges with sources and dates checked
            </caption>
            <thead>
              <tr className="bg-neutral-50 text-left">
                <th scope="col" className="p-3 font-semibold">Item</th>
                <th scope="col" className="p-3 text-right font-semibold">Low</th>
                <th scope="col" className="p-3 text-right font-semibold">Typical range</th>
                <th scope="col" className="p-3 text-right font-semibold">High</th>
                <th scope="col" className="p-3 font-semibold">Unit</th>
                <th scope="col" className="p-3 font-semibold">Source</th>
              </tr>
            </thead>
            <tbody>
              {COST_ANCHORS.map((row) => (
                <tr key={row.label} className="border-t border-[var(--color-line)] align-top">
                  <th scope="row" className="p-3 text-left font-normal">
                    <span className="block font-medium text-neutral-900">{row.label}</span>
                    <span className="mt-1 block text-xs text-neutral-500">{row.note}</span>
                  </th>
                  <td className="p-3 text-right tabular-nums">
                    {row.low === null ? "—" : usd(row.low)}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {row.typicalLow === null || row.typicalHigh === null
                      ? "—"
                      : `${usd(row.typicalLow)} – ${usd(row.typicalHigh)}`}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {row.high === null ? "—" : usd(row.high)}
                  </td>
                  <td className="p-3 text-xs">{row.unit}</td>
                  <td className="p-3 text-xs">
                    <a
                      href={row.source.url}
                      className="underline hover:text-neutral-800"
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {row.source.name}
                    </a>
                    <span className="mt-1 block text-neutral-500">
                      Checked {formatCheckedDate(row.checkedAt)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="model-heading">
        <h2 id="model-heading" className="text-xl font-bold">
          How the model uses these figures
        </h2>
        <div className="mt-3 rounded-xl border border-[var(--color-line)] bg-white p-4 text-sm text-neutral-700">
          <p>
            <span className="font-medium text-neutral-900">Base:</span>{" "}
            {usd(COST_MODEL.baseLow)} low, {usd(COST_MODEL.baseAverage)} average,{" "}
            {usd(COST_MODEL.baseHigh)} high for a ducted whole-home replacement in
            an existing home, used at a {COST_MODEL.referenceTons}-ton reference
            size. Figures are in {COST_MODEL.priceYear} dollars; the next step
            converts them.
          </p>
          <p className="mt-2">
            <span className="font-medium text-neutral-900">Price level:</span> the
            NEEP range is in {COST_MODEL.priceYear} dollars. We multiply it by{" "}
            {COST_MODEL.priceIndex.factor.toFixed(3)} to get{" "}
            {COST_MODEL.priceIndex.currentPeriod} dollars. The factor is the CPI-U
            all-items index for {COST_MODEL.priceIndex.currentPeriod} (
            {COST_MODEL.priceIndex.currentIndex}) divided by the{" "}
            {COST_MODEL.priceIndex.basePeriod} ({COST_MODEL.priceIndex.baseIndex}),
            series {COST_MODEL.priceIndex.seriesId}. October 2026 was the latest
            month published when we checked. CPI-U is a national, general price
            index, not a construction-specific or Northeast index.
          </p>
          <SourceLine
            source={COST_MODEL.priceIndex.source}
            checkedAt={COST_MODEL.priceIndex.checkedAt}
            className="mt-2"
          />
          <p className="mt-2">
            <span className="font-medium text-neutral-900">Input:</span> square
            feet converts to tons at {COST_MODEL.sqftPerTon} sq ft per ton. DOE
            calls one ton per 400 to 500 sq ft a common estimate and notes that an
            efficient house can need 800 to 1,000 sq ft per ton. We use the
            cautious end. A contractor must do a load calculation.
          </p>
          <p className="mt-2">
            <span className="font-medium text-neutral-900">Size:</span> multiply by
            your tons divided by {COST_MODEL.referenceTons}. This assumes cost
            scales with capacity. Real quotes can jump because equipment comes in
            fixed sizes. Our model is built for {COST_MODEL.minTons} to{" "}
            {COST_MODEL.modelledMaxTons} tons. Outside that band the calculator uses
            your real size, keeps the same scaling, and shows a warning that the
            figure is extrapolated.
          </p>
          <p className="mt-2">
            <span className="font-medium text-neutral-900">Labor:</span> multiply{" "}
            {Math.round(COST_MODEL.laborShare * 100)}% of the cost by your area wage
            divided by the national median ({usd(NATIONAL_WAGE.medianAnnual)}). The
            labor share comes from real Massachusetts invoices: $1,837 of labor in a
            $6,560 per ton project.
          </p>
          <p className="mt-2">
            <span className="font-medium text-neutral-900">Known bias:</span> the
            base range is Northeast data, which already carries above-average labor
            costs. In New York City and Boston the wage adjustment can therefore
            double-count some of that premium. Treat the high end as a cautious
            number there.
          </p>
          <p className="mt-2">
            <span className="font-medium text-neutral-900">Not in the model:</span>{" "}
            ductwork, electrical panel work, permits, financing, and any system kept
            as backup. Ductwork averaged $4,500 in the NESCAUM study. Fuel type does
            not change the estimate: it changes which rebates apply.
          </p>
        </div>
      </section>

      <section aria-labelledby="wage-heading">
        <h2 id="wage-heading" className="text-xl font-bold">
          Installer wage data
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-neutral-700">
          BLS Occupational Employment and Wage Statistics, May 2025, occupation
          49-9021 Heating, Air Conditioning, and Refrigeration Mechanics and
          Installers. Median annual wage. The index is the area figure divided by
          the national figure.
        </p>
        <div className="mt-3 overflow-x-auto rounded-xl border border-[var(--color-line)] bg-white">
          <table className="w-full min-w-[38rem] border-collapse text-sm">
            <caption className="sr-only">
              Median annual installer wages by area, May 2025
            </caption>
            <thead>
              <tr className="bg-neutral-50 text-left">
                <th scope="col" className="p-3 font-semibold">Area</th>
                <th scope="col" className="p-3 text-right font-semibold">
                  Median annual wage
                </th>
                <th scope="col" className="p-3 text-right font-semibold">Index</th>
                <th scope="col" className="p-3 font-semibold">Source</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-[var(--color-line)]">
                <th scope="row" className="p-3 text-left font-medium">
                  {NATIONAL_WAGE.name} (base)
                </th>
                <td className="p-3 text-right tabular-nums">
                  {usd(NATIONAL_WAGE.medianAnnual)}
                </td>
                <td className="p-3 text-right tabular-nums">1.00x</td>
                <td className="p-3 text-xs">
                  <a
                    href={NATIONAL_WAGE.url}
                    className="underline"
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    BLS OEWS via O*NET
                  </a>
                </td>
              </tr>
              {wageAreas.map((area) => (
                <tr key={area.id} className="border-t border-[var(--color-line)]">
                  <th scope="row" className="p-3 text-left font-medium">
                    {area.name}
                  </th>
                  <td className="p-3 text-right tabular-nums">
                    {usd(area.medianAnnual)}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {wageIndex(area.medianAnnual)}
                  </td>
                  <td className="p-3 text-xs">
                    <a
                      href={area.url}
                      className="underline"
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      BLS OEWS via O*NET
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-neutral-500">
          ZIP codes are mapped to a state and a wage area with a bundled table. No
          external lookup is made. Where a ZIP block is outside the metro areas we
          have data for, we use the statewide median.
        </p>
      </section>

      <section aria-labelledby="rebate-heading">
        <h2 id="rebate-heading" className="text-xl font-bold">
          Rebate and credit figures
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-neutral-700">
          Amounts are written as the program writes them. Where a program publishes
          only a cap, the calculator uses the cap and says so. Utility programs
          count only for the utility the user picks; state and federal programs
          are not filtered.
        </p>
        <div className="mt-3 overflow-x-auto rounded-xl border border-[var(--color-line)] bg-white">
          <table className="w-full min-w-[56rem] border-collapse text-sm">
            <caption className="sr-only">
              Heat pump incentive records with status, source and date checked
            </caption>
            <thead>
              <tr className="bg-neutral-50 text-left">
                <th scope="col" className="p-3 font-semibold">Program</th>
                <th scope="col" className="p-3 font-semibold">Where</th>
                <th scope="col" className="p-3 font-semibold">Status</th>
                <th scope="col" className="p-3 font-semibold">Amount as published</th>
                <th scope="col" className="p-3 font-semibold">Source</th>
              </tr>
            </thead>
            <tbody>
              {INCENTIVES.map((program) => (
                <tr key={program.id} className="border-t border-[var(--color-line)] align-top">
                  <th scope="row" className="p-3 text-left font-medium">
                    {program.name}
                  </th>
                  <td className="p-3 text-xs">{program.state}</td>
                  <td className="p-3 text-xs capitalize">
                    {program.status.replace("_", " ")}
                  </td>
                  <td className="p-3 text-xs">
                    {program.amountLabel}
                    {program.utilityTerms ? (
                      <ul className="mt-2 space-y-1 border-t border-neutral-200 pt-2">
                        {Object.entries(program.utilityTerms).map(([id, terms]) => (
                          <li key={id}>
                            <span className="font-medium">
                              {utilityName(id) ?? id}:
                            </span>{" "}
                            {terms.amountLabel ?? "Same base amount."}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </td>
                  <td className="p-3 text-xs">
                    <a
                      href={program.source.url}
                      className="underline hover:text-neutral-800"
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {program.source.name}
                    </a>
                    <span className="mt-1 block text-neutral-500">
                      Checked {formatCheckedDate(program.checkedAt)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="utility-heading">
        <h2 id="utility-heading" className="text-xl font-bold">
          Utility choices
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-neutral-700">
          The calculator asks which utility serves the home. A program with a
          utility list counts only when the user picks one of those utilities. The
          names come from the Mass Save sponsor list, the six utilities named in
          the NYS Clean Heat heat pump record, and the Xcel Energy, Consumers
          Energy and DTE Energy pages linked above. State and federal programs
          are not filtered. The form's "Other utility" choice covers utilities
          not listed here.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {UTILITY_STATES.map((state) => (
            <div
              key={state}
              className="rounded-lg border border-[var(--color-line)] bg-white p-3 text-sm"
            >
              <h3 className="font-semibold">{state}</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-neutral-600">
                {utilitiesForState(state).map((utility) => (
                  <li key={utility.id}>{utility.name}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-neutral-500">
          A home with different electric and gas utilities is not matched
          automatically. Pick the utility named in the rebate you want to check.
        </p>
      </section>

      <section aria-labelledby="gaps-heading">
        <h2 id="gaps-heading" className="text-xl font-bold">
          What we have not verified
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-neutral-700">
          These items are missing from the site on purpose. Each one needs a public
          page we can read before it becomes a number.
        </p>
        <ul className="mt-3 space-y-2">
          {UNVERIFIED.map((item) => (
            <li
              key={item.id}
              className="rounded-lg border border-[var(--color-line)] bg-white p-3 text-sm"
            >
              <p className="font-medium">
                {item.area}: {item.what}
              </p>
              <p className="mt-1 text-neutral-600">{item.why}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-[var(--color-line)] bg-white p-4 text-sm">
        <h2 className="text-base font-semibold">Where the data lives</h2>
        <p className="mt-2 text-neutral-700">
          All incentive records are in one typed file, with a source URL and a
          checked date on every record. A documented adapter is ready for the DSIRE
          API (NC State University) when the owner has a key. Nothing on this site
          calls a server at runtime.
        </p>
        <p className="mt-2">
          Utility choices are in <code>data/utilities.ts</code>. A program lists
          the utility IDs it serves in <code>data/incentives.ts</code>.
        </p>
        <p className="mt-2">
          <Link href="/heat-pump-cost-calculator/" className="underline hover:no-underline">
            Back to the calculator
          </Link>
        </p>
      </section>
    </div>
  );
}
