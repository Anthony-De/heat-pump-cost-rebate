"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { SourceLine } from "@/components/SourceLine";
import {
  FEDERAL_TAX_CREDIT,
  incentivesForState,
  type Incentive,
  type IncomeTier,
  type InstallYear,
} from "@/data/incentives";
import { COVERAGE_LABEL, lookupZip } from "@/lib/zip";
import type { StateCode } from "@/data/states";

const TIERS: { value: IncomeTier; label: string }[] = [
  { value: "unknown", label: "I would rather not say" },
  { value: "low", label: "Below 80% of area median income" },
  { value: "moderate", label: "80% to 150% of area median income" },
  { value: "above", label: "Above 150% of area median income" },
];

const STATUS_STYLE: Record<Incentive["status"], { label: string; className: string }> = {
  open: { label: "Open", className: "bg-[var(--color-accent-soft)] text-[#0b5637]" },
  closed: { label: "Closed", className: "bg-neutral-200 text-neutral-700" },
  paused: { label: "Paused", className: "bg-amber-100 text-amber-900" },
  not_launched: { label: "Not launched", className: "bg-neutral-200 text-neutral-700" },
};

type Found = {
  zip: string;
  state: StateCode;
  stateName: string;
  income: IncomeTier;
  year: InstallYear;
  programs: Incentive[];
};

export function RebateFinder() {
  const zipId = useId();
  const incomeId = useId();
  const errorId = useId();

  const [zip, setZip] = useState("");
  const [income, setIncome] = useState<IncomeTier>("unknown");
  const [year, setYear] = useState<InstallYear>(2026);
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<Found | null>(null);
  const [moveToResults, setMoveToResults] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const run = useCallback(
    (zipValue: string, tier: IncomeTier, yearValue: InstallYear, writeUrl: boolean) => {
    setError(null);
    const lookup = lookupZip(zipValue);
    if (!lookup.ok) {
      setError(
        lookup.error === "invalid"
          ? "Enter a 5-digit ZIP code."
          : `We do not cover that ZIP code yet. This version covers ${COVERAGE_LABEL} only.`,
      );
      setFound(null);
      return;
    }
    setMoveToResults(true);
    setFound({
      zip: lookup.zip,
      state: lookup.state,
      stateName: lookup.stateName,
      income: tier,
      year: yearValue,
      programs: incentivesForState(lookup.state),
    });
    if (writeUrl) {
      const params = new URLSearchParams();
      params.set("zip", lookup.zip);
      params.set("income", tier);
      params.set("year", String(yearValue));
      window.history.replaceState(null, "", `?${params.toString()}`);
    }
  }, []);

  const readUrl = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    const zipParam = params.get("zip");
    if (!zipParam) return;
    const tierParam = (params.get("income") ?? "unknown") as IncomeTier;
    const tier = TIERS.some((t) => t.value === tierParam) ? tierParam : "unknown";
    const yearParam: InstallYear = Number(params.get("year")) === 2027 ? 2027 : 2026;
    setZip(zipParam);
    setIncome(tier);
    setYear(yearParam);
    run(zipParam, tier, yearParam, false);
  }, [run]);

  useEffect(() => {
    readUrl();
    window.addEventListener("popstate", readUrl);
    return () => window.removeEventListener("popstate", readUrl);
  }, [readUrl]);

  // A result can sit below the form. On a phone, bring it into view and put
  // focus on its first heading so keyboard and screen reader users land there.
  // Wait a moment after a page change: the router scrolls to the top after the
  // first render, and that would cancel an earlier move.
  useEffect(() => {
    if (!found || !moveToResults) return;
    const timer = window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      headingRef.current?.focus({ preventScroll: true });
      setMoveToResults(false);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [found, moveToResults]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(zip, income, year, true);
  };

  const federal = found
    ? found.programs.filter((p) => p.level === "federal")
    : [];
  const others = found ? found.programs.filter((p) => p.state !== "FED") : [];

  return (
    <div className="space-y-6">
      <p role="status" aria-live="polite" className="sr-only">
        {found
          ? `Found ${others.length} state and utility programs and ${federal.length} federal programs for ${found.stateName} ZIP ${found.zip}.`
          : ""}
      </p>
      <form
        onSubmit={submit}
        noValidate
        className="rounded-xl border border-[var(--color-line)] bg-white p-4 sm:p-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={zipId} className="block text-sm font-medium">
              ZIP code
            </label>
            <input
              id={zipId}
              name="zip"
              type="text"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={5}
              placeholder="80202"
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-3 text-lg tabular-nums"
            />
          </div>
          <div>
            <label htmlFor={incomeId} className="block text-sm font-medium">
              Household income
            </label>
            <select
              id={incomeId}
              value={income}
              onChange={(e) => setIncome(e.target.value as IncomeTier)}
              className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-3"
            >
              {TIERS.map((tier) => (
                <option key={tier.value} value={tier.value}>
                  {tier.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        {error ? (
          <p id={errorId} role="alert" className="mt-2 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          className="mt-4 w-full rounded-lg bg-[var(--color-accent)] px-4 py-3 text-base font-semibold text-white hover:bg-[#0b5637] sm:w-auto"
        >
          Find my rebates
        </button>
      </form>

      {found ? (
        <div ref={resultsRef} className="scroll-mt-4 space-y-5">
          <p className="text-sm text-neutral-600">
            Showing federal, state and large-utility programs for {found.stateName},
            ZIP {found.zip}.{" "}
            {found.year === 2027
              ? "The list uses the current published amounts. Some programs have no 2027 amount; the calculator marks them."
              : "The list uses the current published amounts."}
          </p>
          <Link
            href={`/heat-pump-cost-calculator/?zip=${found.zip}&income=${found.income}&year=${found.year}`}
            className="inline-block rounded-lg bg-[var(--color-accent)] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0b5637]"
          >
            Estimate my net cost for ZIP {found.zip}
          </Link>

          <section aria-labelledby="federal-heading" className="space-y-3">
            <h2
              id="federal-heading"
              ref={headingRef}
              tabIndex={-1}
              className="text-xl font-bold focus:outline-none"
            >
              Federal
            </h2>
            {federal.map((program) => (
              <ProgramCard key={program.id} program={program} income={found.income} />
            ))}
          </section>

          <section aria-labelledby="state-heading" className="space-y-3">
            <h2 id="state-heading" className="text-xl font-bold">
              {found.stateName} state and utility programs
            </h2>
            {others.map((program) => (
              <ProgramCard key={program.id} program={program} income={found.income} />
            ))}
            <p className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-600">
              We do not know which utility serves your address. Check the utility
              named in each program against your bill.{" "}
              <Link href="/heat-pump-cost-data/" className="underline">
                How we collect this data
              </Link>
              .
            </p>
          </section>

          <AdSlot placement="in-content" />
        </div>
      ) : null}
    </div>
  );
}

function ProgramCard({
  program,
  income,
}: {
  program: Incentive;
  income: IncomeTier;
}) {
  const status = program.statusLabel
    ? { label: program.statusLabel, className: "bg-neutral-200 text-neutral-700" }
    : STATUS_STYLE[program.status];
  const needsIncome =
    income === "unknown" &&
    program.incomeTiers.length < 4 &&
    program.status === "open";

  return (
    <article className="rounded-xl border border-[var(--color-line)] bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-semibold">{program.name}</h3>
        <div className="flex flex-wrap gap-1">
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.className}`}>
            {status.label}
          </span>
          {needsIncome ? (
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-900">
              Needs income tier
            </span>
          ) : null}
        </div>
      </div>

      <p className="mt-2 text-sm font-medium">{program.amountLabel}</p>
      <p className="mt-2 text-sm text-neutral-600">
        <span className="font-medium text-neutral-900">Who qualifies:</span>{" "}
        {program.eligibility}
      </p>
      <p className="mt-1 text-sm text-neutral-600">
        <span className="font-medium text-neutral-900">What it pays for:</span>{" "}
        {program.pays}
      </p>
      {program.statusNote ? (
        <p className="mt-2 rounded-md bg-neutral-50 p-2 text-xs text-neutral-600">
          {program.statusNote}
        </p>
      ) : null}
      <SourceLine source={program.source} checkedAt={program.checkedAt} className="mt-2" />
      {program.extraSources?.map((extra) => (
        <SourceLine
          key={extra.url}
          source={extra}
          checkedAt={program.checkedAt}
        />
      ))}
    </article>
  );
}
