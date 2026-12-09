import Link from "next/link";
import type { Metadata } from "next";
import { AdSlot } from "@/components/AdSlot";
import { SourceLine } from "@/components/SourceLine";
import { COST_MODEL } from "@/data/costs";
import { DATA_LAST_CHECKED, FEDERAL_TAX_CREDIT } from "@/data/incentives";
import { WAGE_SOURCE } from "@/data/states";
import { formatCheckedDate, usd } from "@/data/sources";
import { COVERAGE_LABEL, COVERAGE_NOTE } from "@/lib/zip";
import { COVERED_STATES } from "@/data/states";

export const metadata: Metadata = {
  title: "Heat Pump Cost After Rebates — US Calculator",
  description:
    "Enter your ZIP code to estimate a heat pump installation cost after state and utility rebates. Five states covered. Every number has a source and a date checked.",
};

// Empty on Cloudflare and on localhost. Set only for the GitHub Pages backup.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="pt-2">
        <p className="text-sm font-medium text-[var(--color-accent)]">
          {COVERED_STATES.length} states · Every number sourced · Updated{" "}
          {formatCheckedDate(DATA_LAST_CHECKED)}
        </p>
        <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          What will your heat pump really cost after rebates?
        </h1>
        <p className="mt-3 max-w-2xl text-base text-neutral-700 sm:text-lg">
          Enter your ZIP code. We show the installed cost range, the rebates that
          apply to your home, and the net price. You can see every line of the
          arithmetic.
        </p>

        <form
          action={`${basePath}/heat-pump-cost-calculator/`}
          method="get"
          className="mt-5 rounded-xl border border-[var(--color-line)] bg-white p-4 sm:p-5"
        >
          <label htmlFor="home-zip" className="block text-sm font-medium">
            Your ZIP code
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              id="home-zip"
              name="zip"
              type="text"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={5}
              placeholder="11215"
              className="w-full rounded-lg border border-neutral-300 px-4 py-4 text-xl tabular-nums sm:max-w-[12rem]"
            />
            <button
              type="submit"
              className="rounded-lg bg-[var(--color-accent)] px-5 py-4 text-base font-semibold text-white hover:bg-[#0b5637]"
            >
              Estimate my cost
            </button>
          </div>
          <p className="mt-2 text-xs text-neutral-500">
            No account, no email, no tracking script. Coverage: {COVERAGE_LABEL}.
          </p>
        </form>
      </section>

      <AdSlot placement="top" />

      <section aria-labelledby="tools-heading" className="space-y-3">
        <h2 id="tools-heading" className="text-xl font-bold">
          The two tools
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href="/heat-pump-cost-calculator/"
            className="group rounded-xl border border-[var(--color-line)] bg-white p-5 hover:border-[var(--color-accent)]"
          >
            <h3 className="text-lg font-semibold group-hover:text-[var(--color-accent)]">
              Heat pump cost calculator
            </h3>
            <p className="mt-1 text-sm text-neutral-600">
              Installed cost range, federal tax credit, state and utility rebates,
              and your net cost. Line by line.
            </p>
          </Link>
          <Link
            href="/heat-pump-rebate/"
            className="group rounded-xl border border-[var(--color-line)] bg-white p-5 hover:border-[var(--color-accent)]"
          >
            <h3 className="text-lg font-semibold group-hover:text-[var(--color-accent)]">
              Rebate finder
            </h3>
            <p className="mt-1 text-sm text-neutral-600">
              Every program we have checked for your state: amount, who qualifies,
              the source link and the date we checked it.
            </p>
          </Link>
        </div>
      </section>

      <section aria-labelledby="numbers-heading">
        <h2 id="numbers-heading" className="text-xl font-bold">
          How the numbers work
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-neutral-700">
          Three steps make the cost estimate. Rebates are separate and come from
          program pages we read. Nothing here is a quote.
        </p>

        <ol className="mt-4 space-y-4">
          <li className="rounded-xl border border-[var(--color-line)] bg-white p-4">
            <h3 className="font-semibold">1. Start from a published range</h3>
            <p className="mt-1 text-sm text-neutral-700">
              We start at {usd(COST_MODEL.baseLow)} low,{" "}
              {usd(COST_MODEL.baseAverage)} average and {usd(COST_MODEL.baseHigh)} high
              for a whole-home ducted heat pump in an existing home, used at a{" "}
              {COST_MODEL.referenceTons}-ton reference size. That is NEEP market data,
              in {COST_MODEL.priceYear} dollars. We then adjust it to{" "}
              {COST_MODEL.priceIndex.currentPeriod} dollars with the CPI-U (factor{" "}
              {COST_MODEL.priceIndex.factor.toFixed(3)}).
            </p>
            <SourceLine
              source={COST_MODEL.sources.base}
              checkedAt={COST_MODEL.checkedAt}
              className="mt-2"
            />
            <SourceLine
              source={COST_MODEL.priceIndex.source}
              checkedAt={COST_MODEL.priceIndex.checkedAt}
            />
          </li>
          <li className="rounded-xl border border-[var(--color-line)] bg-white p-4">
            <h3 className="font-semibold">2. Scale it and move the labor share</h3>
            <p className="mt-1 text-sm text-neutral-700">
              A larger system costs more in proportion to its tons. Then we move{" "}
              {Math.round(COST_MODEL.laborShare * 100)}% of the project, the labor
              share, by the ratio of your area&apos;s installer wage to the national
              median of {usd(61010)}.
            </p>
            <SourceLine
              source={COST_MODEL.sources.laborShare}
              checkedAt={COST_MODEL.checkedAt}
              className="mt-2"
            />
            <SourceLine source={WAGE_SOURCE.source} checkedAt={WAGE_SOURCE.checkedAt} />
          </li>
          <li className="rounded-xl border border-[var(--color-line)] bg-white p-4">
            <h3 className="font-semibold">3. Subtract what programs publish</h3>
            <p className="mt-1 text-sm text-neutral-700">
              Rebate amounts come from the state energy office or utility page. Each
              one carries a source link and the date we read it. The federal 25C
              credit is now {usd(0)} for a 2026 or later installation, because the
              law ended it after December 31, 2025.
            </p>
            <SourceLine
              source={FEDERAL_TAX_CREDIT.source}
              checkedAt={FEDERAL_TAX_CREDIT.checkedAt}
              className="mt-2"
            />
          </li>
        </ol>

        <p className="mt-4 text-sm">
          <Link href="/heat-pump-cost-data/" className="underline hover:no-underline">
            See all cost data, wage data and sources
          </Link>{" "}
          · {COVERAGE_NOTE}
        </p>
      </section>

      <section className="rounded-xl border border-[var(--color-line)] bg-white p-4">
        <h2 className="text-base font-semibold">What we do not claim</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-neutral-700">
          <li>These are estimates from published data, not quotes from installers.</li>
          <li>
            Rebate amounts are published maximums. The program decides your actual
            award.
          </li>
          <li>
            We leave out numbers we could not verify. Those gaps are listed in
            public on the data page.
          </li>
        </ul>
      </section>
    </div>
  );
}
