import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { RebateFinder } from "@/components/RebateFinder";
import { SourceLine } from "@/components/SourceLine";
import { DATA_LAST_CHECKED } from "@/data/incentives";
import { CHECKED_AT, SOURCES } from "@/data/source-registry";
import { formatCheckedDate } from "@/data/sources";
import { COVERAGE_LABEL, COVERAGE_NOTE } from "@/lib/zip";

export const metadata: Metadata = {
  title: "Heat Pump Rebate Finder by ZIP Code",
  description:
    "Enter a ZIP code to see federal, state and utility heat pump rebates: amount, who qualifies, income tiers, source link and the date checked.",
};

export default function RebateFinderPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Heat pump rebate finder
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-700 sm:text-base">
          Enter a ZIP code. Get every program we have verified for your state, with
          the amount, who qualifies, the source link and the date we checked it.
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          {COVERAGE_NOTE} Data checked {formatCheckedDate(DATA_LAST_CHECKED)}.
        </p>
      </header>

      <AdSlot placement="top" />

      <RebateFinder />

      <section className="rounded-xl border border-[var(--color-line)] bg-white p-4 text-sm">
        <h2 className="text-base font-semibold">The two income tiers</h2>
        <p className="mt-2 text-neutral-700">
          DOE Home Energy Rebates use household income against the area median
          income (AMI) for your area:
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-neutral-700">
          <li>
            <span className="font-medium">Below 80% of AMI:</span> state programs can
            pay up to 100% of the qualified project cost, within each measure cap.
          </li>
          <li>
            <span className="font-medium">80% to 150% of AMI:</span> up to 50% of the
            qualified project cost, within the same caps.
          </li>
          <li>
            <span className="font-medium">Above 150% of AMI:</span> not eligible for
            these income-qualified programs. Market-rate utility rebates can still
            apply.
          </li>
        </ul>
        <p className="mt-2 text-neutral-600">
          We do not look up your AMI. HUD publishes it by county and household size,
          and the program checks your income anyway. Pick the tier that fits, or
          leave it unset and we list the income programs without counting them.
        </p>
        <SourceLine source={SOURCES.miHer} checkedAt={CHECKED_AT} className="mt-2" />
        <SourceLine source={SOURCES.coHear} checkedAt={CHECKED_AT} />
      </section>

      <section className="rounded-xl border border-[var(--color-line)] bg-white p-4 text-sm">
        <h2 className="text-base font-semibold">The federal credit has ended</h2>
        <p className="mt-2 text-neutral-700">
          The federal 25C tax credit was 30% of cost, up to $2,000 for heat pumps.
          Under P.L. 119-21 it does not apply to property placed in service after
          December 31, 2025. For a 2026 or later installation the amount is $0.
          The IRS page is linked on the federal credit card above.
        </p>
        <p className="mt-2">
          <Link href="/heat-pump-cost-calculator/" className="underline hover:no-underline">
            Use the cost calculator
          </Link>{" "}
          to see what that does to your net price.
        </p>
      </section>
    </div>
  );
}
