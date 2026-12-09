import type { Metadata } from "next";
import Link from "next/link";
import { CostCalculator } from "@/components/CostCalculator";
import { COST_MODEL } from "@/data/costs";
import { DATA_LAST_CHECKED } from "@/data/incentives";
import { formatCheckedDate } from "@/data/sources";
import { COVERAGE_LABEL } from "@/lib/zip";

export const metadata: Metadata = {
  title: "Heat Pump Cost Calculator",
  description:
    "Estimate a heat pump installation cost by ZIP code, house size or tons, and heating fuel. See the installed cost range, rebates and net cost, line by line.",
};

export default function CostCalculatorPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Heat pump cost calculator
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-700 sm:text-base">
          Installed cost range, rebates that apply to your home, and your net cost.
          Every line of the arithmetic is on the page. Estimates only.
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          Coverage: {COVERAGE_LABEL}. Data checked {formatCheckedDate(DATA_LAST_CHECKED)}.
        </p>
      </header>

      <CostCalculator />

      <section className="rounded-xl border border-[var(--color-line)] bg-white p-4 text-sm">
        <h2 className="text-base font-semibold">Before you use the number</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-neutral-700">
          <li>
            The range is for a whole-home ducted replacement. Ductless systems are
            not modelled yet.
          </li>
          <li>
            Your heating fuel changes which rebates apply. It does not change the
            installed cost estimate.
          </li>
          <li>
            Ductwork and electrical work can add thousands. They are listed as
            separate items on the{" "}
            <Link href="/heat-pump-cost-data/" className="underline">
              data page
            </Link>
            , not inside the estimate.
          </li>
          <li>
            The installed cost base is in {COST_MODEL.priceYear} dollars. We adjust
            it to {COST_MODEL.priceIndex.currentPeriod} dollars with the CPI-U
            (factor {COST_MODEL.priceIndex.factor.toFixed(3)}).
          </li>
          <li>
            We count one program per program family, because stacking rules are not
            verified. Other programs are listed under the results.
          </li>
          <li>
            The install year changes which rebate amounts apply. 2026 has
            deadlines; 2027 amounts are shown where the program has posted them.
          </li>
          <li>
            In Massachusetts, a project that keeps the old boiler as backup gets the
            lower partial-home rate. If you are not sure, we use that lower rate.
          </li>
        </ul>
      </section>
    </div>
  );
}
