import Link from "next/link";
import { DATA_LAST_CHECKED } from "@/data/incentives";
import { formatCheckedDate } from "@/data/sources";
import { COVERAGE_LABEL } from "@/lib/zip";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--color-line)] bg-white">
      <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-8 text-sm text-neutral-600 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-semibold text-neutral-900">Heat Pump Cost</p>
          <p className="mt-1">
            An estimate, not a quote. Only a contractor who has seen your home can
            give you a real price.
          </p>
        </div>
        <div>
          <p className="font-semibold text-neutral-900">Coverage</p>
          <p className="mt-1">
            {COVERAGE_LABEL} in this version. Other states are not in the data file
            yet.
          </p>
          <p className="mt-1">
            Incentive data checked {formatCheckedDate(DATA_LAST_CHECKED)}.
          </p>
        </div>
        <div>
          <p className="font-semibold text-neutral-900">Pages</p>
          <ul className="mt-1 space-y-1">
            <li>
              <Link className="underline hover:no-underline" href="/heat-pump-cost-calculator/">
                Heat pump cost calculator
              </Link>
            </li>
            <li>
              <Link className="underline hover:no-underline" href="/heat-pump-rebate/">
                Rebate finder by ZIP code
              </Link>
            </li>
            <li>
              <Link className="underline hover:no-underline" href="/heat-pump-cost-data/">
                Cost data and sources
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
