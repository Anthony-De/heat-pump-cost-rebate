import Link from "next/link";
import { CopyLinkButton } from "@/components/CopyLinkButton";
import { SourceLine } from "@/components/SourceLine";
import { COST_MODEL, sizeWarning } from "@/data/costs";
import {
  FEDERAL_TAX_CREDIT,
  type HeatingFuel,
  type IncomeTier,
  type InstallYear,
} from "@/data/incentives";
import { usd } from "@/data/sources";
import { utilitiesForState } from "@/data/utilities";
import {
  fuelLabel,
  tierLabel,
  type CostEstimate,
  type IncentiveOutcome,
} from "@/lib/calculator";
import type { StateCode } from "@/data/states";

export type Result = {
  zip: string;
  state: StateCode;
  stateName: string;
  year: InstallYear;
  /** Utility ID, "other", "unsure", or "" when the user did not answer. */
  utility: string;
  /** Name shown in the result, or a label for "other" and "unsure". */
  utilityName: string;
  tons: number;
  fuel: HeatingFuel;
  replacing: boolean;
  income: IncomeTier;
  estimate: CostEstimate;
  outcome: IncentiveOutcome;
};

function yearNote(
  result: Result,
  hasNotPosted: boolean,
): { title: string; text: string } {
  if (result.year === 2027) {
    return {
      title: "2027 amounts",
      text: hasNotPosted
        ? "We show 2027 amounts where the program has posted them. Programs with no 2027 amount are listed below and not counted."
        : "We show 2027 amounts where the program has posted them.",
    };
  }
  if (result.state === "CO") {
    if (result.utility === "other") {
      return {
        title: "2026 amounts",
        text: "Rebate amounts can change on January 1. Each program below shows the date we checked it.",
      };
    }
    return {
      title: "2026 deadline",
      text: "Xcel Energy needs the work invoiced by Dec 31, 2026. If your install moves into 2027, change the year to see what changes.",
    };
  }
  if (result.state === "MA") {
    if (result.utility === "other") {
      return {
        title: "2026 amounts",
        text: "Rebate amounts can change on January 1. Each program below shows the date we checked it.",
      };
    }
    return {
      title: "2026 deadline",
      text: "Mass Save 2026 rates end on Dec 31, 2026. The 2027 rates are lower. If your install moves into 2027, change the year.",
    };
  }
  return {
    title: "2026 amounts",
    text: "Rebate amounts can change on January 1. Each program below shows the date we checked it.",
  };
}

export function Results({ result }: { result: Result }) {
  const { estimate, outcome } = result;
  const netAverage = Math.max(0, estimate.average - outcome.total);
  const netLow = Math.max(0, estimate.low - outcome.total);
  const netHigh = Math.max(0, estimate.high - outcome.total);
  const warning = sizeWarning(estimate.tons);
  const note = yearNote(result, outcome.amountNotPosted.length > 0);

  return (
    <section aria-labelledby="results-heading" className="space-y-4">
      <h2 id="results-heading" className="text-xl font-bold">
        Your estimate
      </h2>

      {warning ? (
        <div
          role="note"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <p className="font-semibold">Outside our published range</p>
          <p className="mt-1">{warning}</p>
        </div>
      ) : null}

      <div
        role="note"
        className="rounded-xl border border-[var(--color-line)] bg-white p-4 text-sm"
      >
        <p className="font-semibold">{note.title}</p>
        <p className="mt-1 text-neutral-700">{note.text}</p>
      </div>

      <div className="rounded-xl border border-[var(--color-line)] bg-white p-4 sm:p-5">
        <p className="text-sm text-neutral-600">
          {result.stateName} · ZIP {result.zip} · {result.year} installation ·{" "}
          {estimate.tons}-ton system · {fuelLabel(result.fuel)} ·{" "}
          {tierLabel(result.income)}
          {result.utility &&
          result.utility !== "other" &&
          result.utility !== "unsure"
            ? ` · ${result.utilityName}`
            : ""}
        </p>
        <p className="mt-2 text-sm font-medium">
          Estimated net cost in {COST_MODEL.priceIndex.currentPeriod} dollars
        </p>
        <p className="text-4xl font-bold tabular-nums tracking-tight">
          {usd(netAverage)}
        </p>
        <p className="mt-1 text-sm text-neutral-600">
          Range {usd(netLow)} to {usd(netHigh)} after {usd(outcome.total)} in
          rebates we can calculate. This is an estimate, not a quote.
        </p>
        <p className="mt-2 text-xs text-neutral-500">
          Installed cost adjusted with the CPI-U (factor{" "}
          {COST_MODEL.priceIndex.factor.toFixed(3)}, {COST_MODEL.priceYear} to{" "}
          {COST_MODEL.priceIndex.currentPeriod}).{" "}
          <a
            href={COST_MODEL.priceIndex.source.url}
            className="underline"
            target="_blank"
            rel="noreferrer noopener"
          >
            BLS source
          </a>
          .
        </p>
        <p className="mt-3 rounded-lg bg-[var(--color-accent-soft)] p-3 text-sm">
          <span className="font-semibold tabular-nums">{usd(estimate.average)}</span>{" "}
          average installed cost −{" "}
          <span className="font-semibold tabular-nums">{usd(outcome.total)}</span>{" "}
          rebates ={" "}
          <span className="font-semibold tabular-nums">{usd(netAverage)}</span> net.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <CopyLinkButton />
        <Link
          href={`/heat-pump-rebate/?zip=${result.zip}&income=${result.income}&year=${result.year}`}
          className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-medium hover:bg-neutral-50"
        >
          See every program for ZIP {result.zip}
        </Link>
      </div>

      <div className="rounded-xl border border-[var(--color-line)] bg-white">
        <div className="border-b border-[var(--color-line)] p-4">
          <h3 className="text-base font-semibold">How we get the installed cost</h3>
          <p className="mt-1 text-xs text-neutral-500">
            Each step is shown so you can check the arithmetic.
          </p>
        </div>
        <ol>
          {estimate.steps.map((step) => (
            <li
              key={step.key}
              className="border-b border-[var(--color-line)] p-4 last:border-b-0"
            >
              <p className="text-sm font-medium">{step.label}</p>
              <p className="mt-1 text-xs text-neutral-500">{step.detail}</p>
              <dl className="mt-2 grid grid-cols-3 gap-2 rounded-lg bg-neutral-50 p-2">
                <div>
                  <dt className="text-xs text-neutral-500">Low</dt>
                  <dd className="text-sm tabular-nums">{usd(step.low)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Average</dt>
                  <dd className="text-sm font-medium tabular-nums">
                    {usd(step.average)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">High</dt>
                  <dd className="text-sm tabular-nums">{usd(step.high)}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
        <div className="border-y-2 border-neutral-300 bg-neutral-50 p-4">
          <p className="text-sm font-semibold">
            Estimated installed cost in {COST_MODEL.priceIndex.currentPeriod}{" "}
            dollars
          </p>
          <dl className="mt-2 grid grid-cols-3 gap-2">
            <div>
              <dt className="text-xs text-neutral-500">Low</dt>
              <dd className="font-semibold tabular-nums">{usd(estimate.low)}</dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500">Average</dt>
              <dd className="font-semibold tabular-nums">{usd(estimate.average)}</dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500">High</dt>
              <dd className="font-semibold tabular-nums">{usd(estimate.high)}</dd>
            </div>
          </dl>
        </div>
        <div className="p-3">
          <SourceLine
            source={COST_MODEL.sources.base}
            checkedAt={COST_MODEL.checkedAt}
          />
          <SourceLine
            source={COST_MODEL.priceIndex.source}
            checkedAt={COST_MODEL.priceIndex.checkedAt}
          />
          <SourceLine
            source={COST_MODEL.sources.laborShare}
            checkedAt={COST_MODEL.checkedAt}
          />
        </div>
      </div>

      <div className="rounded-xl border border-[var(--color-line)] bg-white">
        <div className="border-b border-[var(--color-line)] p-4">
          <h3 className="text-base font-semibold">Federal tax credit</h3>
          <p className="mt-1 text-sm">
            <span className="font-semibold">{usd(0)}</span> for a {result.year}{" "}
            installation.
          </p>
          <p className="mt-1 text-sm text-neutral-600">{FEDERAL_TAX_CREDIT.amountLabel}</p>
          <p className="mt-2 text-sm text-neutral-600">
            {FEDERAL_TAX_CREDIT.statusNote}
          </p>
          <p className="mt-2 text-sm text-neutral-600">
            This tax credit is separate from the DOE Home Energy Rebates, which
            state programs pay. Those appear in your rebate list when they are open.
          </p>
          <SourceLine
            source={FEDERAL_TAX_CREDIT.source}
            checkedAt={FEDERAL_TAX_CREDIT.checkedAt}
            className="mt-2"
          />
        </div>

        <div className="p-4">
          <h3 className="text-base font-semibold">
            Rebates counted in your total
          </h3>
          {outcome.counted.length === 0 ? (
            <p className="mt-2 text-sm text-neutral-600">
              We found no open rebate with a published {result.year} amount for this
              project. Check the rebate finder for the programs and their sources.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {outcome.counted.map(({ incentive, amount }) => (
                <li key={incentive.id} className="border-t border-[var(--color-line)] pt-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-medium">{incentive.name}</p>
                    <p className="font-semibold tabular-nums">{usd(amount)}</p>
                  </div>
                  <p className="mt-1 text-sm text-neutral-600">{incentive.amountLabel}</p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Applies to you: {incentive.eligibility}
                  </p>
                  <SourceLine
                    source={incentive.source}
                    checkedAt={incentive.checkedAt}
                    className="mt-1"
                  />
                  {incentive.extraSources?.map((extra) => (
                    <SourceLine
                      key={extra.url}
                      source={extra}
                      checkedAt={incentive.checkedAt}
                    />
                  ))}
                </li>
              ))}
            </ul>
          )}

          <p className="mt-4 border-t border-[var(--color-line)] pt-3 text-sm">
            Rebates total:{" "}
            <span className="font-semibold tabular-nums">{usd(outcome.total)}</span>. We
            count one program per program family, because we cannot confirm that
            they combine.
          </p>
          {utilitiesForState(result.state).length > 0 ? (
            <p className="mt-2 text-xs text-neutral-500">
              {result.utility === "other"
                ? "Programs from a utility you did not pick are listed, not counted."
                : result.utility === "unsure" || !result.utility
                  ? "Utility programs are not counted until you pick your utility. Programs with no 2027 amount are listed separately."
                  : "Utility rebates are counted only for the utility you picked. Statewide and federal programs are not affected."}
            </p>
          ) : null}
        </div>
      </div>

      {(outcome.alternatives.length > 0 ||
        outcome.notForProject.length > 0 ||
        outcome.needsIncome.length > 0 ||
        outcome.needsUtility.length > 0 ||
        outcome.unavailable.length > 0 ||
        outcome.amountNotPosted.length > 0) && (
        <div className="rounded-xl border border-[var(--color-line)] bg-white p-4 text-sm">
          <h3 className="text-base font-semibold">Other programs you should know about</h3>

          {outcome.needsUtility.length > 0 && (
            <div className="mt-3">
              <p className="font-medium">Needs your utility</p>
              <ul className="mt-1 space-y-2 text-neutral-600">
                {outcome.needsUtility.map((incentive) => (
                  <li key={incentive.id}>
                    <span className="text-neutral-900">{incentive.name}</span> —{" "}
                    {incentive.amountLabel}
                    <SourceLine
                      source={incentive.source}
                      checkedAt={incentive.checkedAt}
                      className="mt-1"
                    />
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-xs text-neutral-500">
                Pick the utility that serves your home to check these. We still
                count one program per family.
              </p>
            </div>
          )}

          {outcome.needsIncome.length > 0 && (
            <div className="mt-3">
              <p className="font-medium">Needs your income tier</p>
              <ul className="mt-1 space-y-2 text-neutral-600">
                {outcome.needsIncome.map((incentive) => (
                  <li key={incentive.id}>
                    <span className="text-neutral-900">{incentive.name}</span> —{" "}
                    {incentive.amountLabel}{" "}
                    <a
                      href={incentive.source.url}
                      className="underline"
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      ({incentive.source.name})
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {outcome.alternatives.length > 0 && (
            <div className="mt-4">
              <p className="font-medium">Other programs in the same family, not added</p>
              <ul className="mt-1 space-y-2 text-neutral-600">
                {outcome.alternatives.map(({ incentive, amount }) => (
                  <li key={incentive.id}>
                    <span className="text-neutral-900">{incentive.name}</span> —{" "}
                    {usd(amount)}. {incentive.amountLabel}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {outcome.amountNotPosted.length > 0 && (
            <div className="mt-4">
              <p className="font-medium">No {result.year} amount posted</p>
              <ul className="mt-1 space-y-2 text-neutral-600">
                {outcome.amountNotPosted.map((incentive) => (
                  <li key={incentive.id}>
                    <span className="text-neutral-900">{incentive.name}</span> — no{" "}
                    {result.year} amount is posted. The 2026 amount was:{" "}
                    {incentive.amountLabel}
                    <SourceLine
                      source={incentive.source}
                      checkedAt={incentive.checkedAt}
                      className="mt-1"
                    />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {outcome.notForProject.length > 0 && (
            <div className="mt-4">
              <p className="font-medium">Does not fit this project</p>
              <ul className="mt-1 space-y-2 text-neutral-600">
                {outcome.notForProject.map(({ incentive, reason }) => (
                  <li key={incentive.id}>
                    <span className="text-neutral-900">{incentive.name}</span> — {reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {outcome.unavailable.length > 0 && (
            <details className="mt-4">
              <summary className="cursor-pointer font-medium">
                Closed, paused or not launched ({outcome.unavailable.length})
              </summary>
              <ul className="mt-2 space-y-2 text-neutral-600">
                {outcome.unavailable.map(({ incentive, reason }) => (
                  <li key={incentive.id}>
                    <span className="text-neutral-900">{incentive.name}</span> — {reason}{" "}
                    <a
                      href={incentive.source.url}
                      className="underline"
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      Source
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}

      <div className="rounded-xl border border-[var(--color-line)] bg-white p-4 text-sm">
        <h3 className="text-base font-semibold">What this leaves out</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-neutral-600">
          <li>Ductwork changes, which averaged $4,500 in the NESCAUM study.</li>
          <li>Electrical panel or circuit upgrades.</li>
          <li>Permits, financing costs and any second system kept as backup.</li>
          <li>
            Rebates are published maximums. Your real award can be lower. The
            program decides.
          </li>
          <li>
            Local city or county rebates are not in the data file yet.{" "}
            <Link href="/heat-pump-cost-data/" className="underline">
              See the full list of gaps
            </Link>
            .
          </li>
        </ul>
      </div>
    </section>
  );
}
