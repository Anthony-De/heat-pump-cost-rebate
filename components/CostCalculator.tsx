"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { QuoteCta } from "@/components/QuoteCta";
import { Results, type Result } from "@/components/CostResults";
import { COST_MODEL, roundTons, sizeWarning, tonsFromSqft } from "@/data/costs";
import type {
  HeatingFuel,
  IncomeTier,
  InstallYear,
  SystemConfig,
} from "@/data/incentives";
import { usd } from "@/data/sources";
import { applyIncentives, estimateCost } from "@/lib/calculator";
import { utilitiesForState } from "@/data/utilities";
import { COVERAGE_LABEL, lookupZip } from "@/lib/zip";

type FormState = {
  zip: string;
  utility: string;
  year: InstallYear;
  sizeMode: "sqft" | "tons";
  sqft: string;
  tons: string;
  fuel: HeatingFuel;
  replacing: boolean;
  income: IncomeTier;
  design: SystemConfig | "unsure";
};

const DEFAULT_FORM: FormState = {
  zip: "",
  utility: "",
  year: 2026,
  sizeMode: "sqft",
  sqft: "1800",
  tons: "3",
  fuel: "gas",
  replacing: true,
  income: "unknown",
  design: "unsure",
};

const FUELS: { value: HeatingFuel; label: string }[] = [
  { value: "gas", label: "Natural gas" },
  { value: "oil", label: "Oil" },
  { value: "propane", label: "Propane" },
  { value: "electric_resistance", label: "Electric resistance" },
  { value: "none", label: "No system yet (new installation)" },
];

const INCOMES: { value: IncomeTier; label: string }[] = [
  { value: "unknown", label: "I would rather not say" },
  { value: "low", label: "Below 80% of area median income" },
  { value: "moderate", label: "80% to 150% of area median income" },
  { value: "above", label: "Above 150% of area median income" },
];

export function CostCalculator() {
  const ids = {
    zip: useId(),
    utility: useId(),
    utilityNote: useId(),
    year: useId(),
    sqft: useId(),
    tons: useId(),
    fuel: useId(),
    replacing: useId(),
    income: useId(),
    design: useId(),
    sizeLegend: useId(),
    zipError: useId(),
    sizeError: useId(),
  };

  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [error, setError] = useState<string | null>(null);
  const [zipError, setZipError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [moveToResults, setMoveToResults] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const run = useCallback((next: FormState, writeUrl: boolean) => {
    setZipError(null);
    setError(null);

    const zip = lookupZip(next.zip);
    if (!zip.ok) {
      if (zip.error === "invalid") {
        setZipError("Enter a 5-digit ZIP code.");
      } else {
        setZipError(
          `We do not cover that ZIP code yet. This version covers ${COVERAGE_LABEL} only.`,
        );
      }
      setResult(null);
      return;
    }

    let tons: number;
    if (next.sizeMode === "sqft") {
      const sqft = Number(next.sqft);
      if (!Number.isFinite(sqft) || sqft < 200 || sqft > 12000) {
        setError("Enter a house size between 200 and 12,000 square feet.");
        setResult(null);
        return;
      }
      tons = tonsFromSqft(sqft);
    } else {
      const raw = Number(next.tons);
      if (!Number.isFinite(raw) || raw < 1 || raw > 20) {
        setError("Enter a system size between 1 and 20 tons.");
        setResult(null);
        return;
      }
      tons = roundTons(raw);
    }

    const estimate = estimateCost(tons, zip.wageArea);
    const utilityOptions = utilitiesForState(zip.state);
    const utility =
      next.utility === "other" ||
      next.utility === "unsure" ||
      utilityOptions.some((option) => option.id === next.utility)
        ? next.utility
        : "";
    const outcome = applyIncentives(
      {
        state: zip.state,
        zip: zip.zip,
        tons,
        fuel: next.fuel,
        replacing: next.replacing,
        income: next.income,
        config: next.design,
        installYear: next.year,
        utility,
      },
      estimate.average,
    );

    setMoveToResults(true);
    setResult({
      zip: zip.zip,
      state: zip.state,
      stateName: zip.stateName,
      tons,
      year: next.year,
      utility,
      utilityName:
        utilityOptions.find((option) => option.id === utility)?.name ??
        (utility === "other"
          ? "Other utility"
          : utility === "unsure"
            ? "Utility not sure"
            : "Utility not selected"),
      fuel: next.fuel,
      replacing: next.replacing,
      income: next.income,
      estimate,
      outcome,
    });

    if (writeUrl) {
      const params = new URLSearchParams();
      params.set("zip", zip.zip);
      if (utility) params.set("utility", utility);
      params.set("year", String(next.year));
      if (next.sizeMode === "sqft") {
        params.set("sqft", String(Math.round(Number(next.sqft))));
      } else {
        params.set("tons", String(tons));
      }
      params.set("fuel", next.fuel);
      params.set("replacing", next.replacing ? "1" : "0");
      params.set("income", next.income);
      params.set("design", next.design);
      window.history.replaceState(null, "", `?${params.toString()}`);
    }
  }, []);

  const readUrl = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    const zip = params.get("zip");
    if (!zip) return;
    const sqftParam = params.get("sqft");
    const tonsParam = params.get("tons");
    const fuel = (params.get("fuel") ?? "gas") as HeatingFuel;
    const income = (params.get("income") ?? "unknown") as IncomeTier;
    const rawDesign = params.get("design") ?? "unsure";
    const year: InstallYear = Number(params.get("year")) === 2027 ? 2027 : 2026;
    const utility = params.get("utility") ?? "";
    const design: FormState["design"] =
      rawDesign === "whole-home" || rawDesign === "partial"
        ? rawDesign
        : "unsure";
    const next: FormState = {
      zip,
      utility,
      year,
      sizeMode: sqftParam ? "sqft" : tonsParam ? "tons" : "sqft",
      sqft: sqftParam ?? DEFAULT_FORM.sqft,
      tons: tonsParam ?? DEFAULT_FORM.tons,
      fuel: FUELS.some((f) => f.value === fuel) ? fuel : "gas",
      replacing: params.get("replacing") !== "0",
      income: INCOMES.some((i) => i.value === income) ? income : "unknown",
      design,
    };
    setForm(next);
    run(next, false);
  }, [run]);

  useEffect(() => {
    readUrl();
    window.addEventListener("popstate", readUrl);
    return () => window.removeEventListener("popstate", readUrl);
  }, [readUrl]);

  // After a submit, bring the result into view for sighted users on a phone.
  useEffect(() => {
    if (result && moveToResults) {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      setMoveToResults(false);
    }
  }, [result, moveToResults]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    run(form, true);
  };

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const zipPreview = lookupZip(form.zip);
  const showDesign = zipPreview.ok && zipPreview.state === "MA";
  const stateUtilities = zipPreview.ok ? utilitiesForState(zipPreview.state) : [];
  const showUtility = stateUtilities.length > 0;
  const utilityValue =
    form.utility === "other" ||
    form.utility === "unsure" ||
    stateUtilities.some((option) => option.id === form.utility)
      ? form.utility
      : "";

  const utilitySummary =
    result?.utility &&
    result.utility !== "other" &&
    result.utility !== "unsure"
      ? `, ${result.utilityName}`
      : "";
  const utilityStateNote =
    result && utilitiesForState(result.state).length > 0
      ? result.utility === "other"
        ? " Utility programs from other companies are not counted."
        : !result.utility || result.utility === "unsure"
          ? " Some utility programs are listed but not counted until you pick your utility."
          : ""
      : "";

  const liveSummary = result
    ? `Estimate ready for ${result.stateName} ZIP ${result.zip}${utilitySummary}, ${result.year} installation. Estimated net cost ${usd(
        Math.max(0, result.estimate.average - result.outcome.total),
      )}, range ${usd(Math.max(0, result.estimate.low - result.outcome.total))} to ${usd(
        Math.max(0, result.estimate.high - result.outcome.total),
      )}, after ${usd(result.outcome.total)} in rebates.${utilityStateNote}${
        sizeWarning(result.estimate.tons)
          ? ` Note: ${sizeWarning(result.estimate.tons)}`
          : ""
      }`
    : "";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="min-w-0 space-y-6">
        {/* Always mounted so screen readers announce the result when it appears. */}
        <p role="status" aria-live="polite" className="sr-only">
          {liveSummary}
        </p>
        <AdSlot placement="top" />

        <form
          onSubmit={submit}
          noValidate
          aria-describedby={error ? `${ids.sizeError}` : undefined}
          className="rounded-xl border border-[var(--color-line)] bg-white p-4 sm:p-5"
        >
          <h2 className="text-lg font-semibold">Your home</h2>
          <div className="mt-4 space-y-5">
            <div>
              <label htmlFor={ids.zip} className="block text-sm font-medium">
                ZIP code
              </label>
              <input
                id={ids.zip}
                name="zip"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={5}
                placeholder="11215"
                value={form.zip}
                onChange={(e) => update("zip", e.target.value)}
                aria-invalid={zipError ? true : undefined}
                aria-describedby={zipError ? ids.zipError : undefined}
                className="mt-1 w-full max-w-[12rem] rounded-lg border border-neutral-300 px-3 py-3 text-lg tabular-nums"
              />
              {zipError ? (
                <p id={ids.zipError} role="alert" className="mt-1 text-sm text-red-700">
                  {zipError}
                </p>
              ) : null}
            </div>

            {showUtility ? (
              <div>
                <label
                  htmlFor={ids.utility}
                  className="block text-sm font-medium"
                >
                  Utility that serves this home
                </label>
                <select
                  id={ids.utility}
                  value={utilityValue}
                  onChange={(e) => update("utility", e.target.value)}
                  aria-describedby={ids.utilityNote}
                  className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2"
                >
                  <option value="">Select your utility</option>
                  {stateUtilities.map((utility) => (
                    <option key={utility.id} value={utility.id}>
                      {utility.name}
                    </option>
                  ))}
                  <option value="other">Other utility</option>
                  <option value="unsure">I am not sure</option>
                </select>
                <p
                  id={ids.utilityNote}
                  className="mt-1 text-xs text-neutral-500"
                >
                  We count a utility rebate only when you pick the company that
                  serves your home. If your electric and gas utilities are
                  different, pick the one named in the rebate you want to check.
                </p>
              </div>
            ) : null}

            <div>
              <label htmlFor={ids.year} className="block text-sm font-medium">
                Install year
              </label>
              <select
                id={ids.year}
                value={form.year}
                onChange={(e) =>
                  update("year", Number(e.target.value) === 2027 ? 2027 : 2026)
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2"
              >
                <option value={2026}>2026</option>
                <option value={2027}>2027</option>
              </select>
              <p className="mt-1 text-xs text-neutral-500">
                {form.year === 2026
                  ? "2026 deadline: Xcel Energy in Colorado needs the work invoiced by Dec 31, 2026. Mass Save in Massachusetts ends its 2026 rates that day."
                  : "We show 2027 amounts where the program has posted them. Programs with no 2027 amount are listed but not counted."}
              </p>
            </div>

            <fieldset>
              <legend className="text-sm font-medium">System size</legend>
              <div className="mt-2 flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="sizeMode"
                    value="sqft"
                    checked={form.sizeMode === "sqft"}
                    onChange={() => update("sizeMode", "sqft")}
                  />
                  House size
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="sizeMode"
                    value="tons"
                    checked={form.sizeMode === "tons"}
                    onChange={() => update("sizeMode", "tons")}
                  />
                  System tons
                </label>
              </div>
              {form.sizeMode === "sqft" ? (
                <div className="mt-3">
                  <label htmlFor={ids.sqft} className="block text-sm">
                    Heated square feet
                  </label>
                  <input
                    id={ids.sqft}
                    type="number"
                    inputMode="numeric"
                    min={200}
                    max={12000}
                    step={50}
                    value={form.sqft}
                    onChange={(e) => update("sqft", e.target.value)}
                    className="mt-1 w-full max-w-[10rem] rounded-lg border border-neutral-300 px-3 py-2 tabular-nums"
                  />
                  <p className="mt-1 text-xs text-neutral-500">
                    We convert square feet to tons at {COST_MODEL.sqftPerTon} sq ft
                    per ton. That is a rule of thumb, not a load calculation.{" "}
                    <a
                      href={COST_MODEL.sources.sizing.url}
                      className="underline"
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      DOE guide
                    </a>
                    .
                  </p>
                </div>
              ) : (
                <div className="mt-3">
                  <label htmlFor={ids.tons} className="block text-sm">
                    System size in tons
                  </label>
                  <input
                    id={ids.tons}
                    type="number"
                    inputMode="decimal"
                    min={1}
                    max={20}
                    step={0.5}
                    value={form.tons}
                    onChange={(e) => update("tons", e.target.value)}
                    className="mt-1 w-full max-w-[10rem] rounded-lg border border-neutral-300 px-3 py-2 tabular-nums"
                  />
                </div>
              )}
            </fieldset>

            <div>
              <label htmlFor={ids.fuel} className="block text-sm font-medium">
                Current heating fuel
              </label>
              <select
                id={ids.fuel}
                value={form.fuel}
                onChange={(e) => update("fuel", e.target.value as HeatingFuel)}
                className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2"
              >
                {FUELS.map((fuel) => (
                  <option key={fuel.value} value={fuel.value}>
                    {fuel.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-neutral-500">
                Fuel changes which rebates apply. It does not change the cost
                estimate.
              </p>
            </div>

            <div>
              <label htmlFor={ids.replacing} className="block text-sm font-medium">
                Are you replacing an existing system?
              </label>
              <select
                id={ids.replacing}
                value={form.replacing ? "yes" : "no"}
                onChange={(e) => update("replacing", e.target.value === "yes")}
                className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2"
              >
                <option value="yes">Yes</option>
                <option value="no">No, first-time installation</option>
              </select>
            </div>

            {showDesign ? (
              <div>
                <label htmlFor={ids.design} className="block text-sm font-medium">
                  Will the heat pump be the only heat source?
                </label>
                <select
                  id={ids.design}
                  value={form.design}
                  onChange={(e) =>
                    update("design", e.target.value as FormState["design"])
                  }
                  className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2"
                >
                  <option value="whole-home">Yes, whole home</option>
                  <option value="partial">No, the old system stays as backup</option>
                  <option value="unsure">Not sure yet</option>
                </select>
                <p className="mt-1 text-xs text-neutral-500">
                  Mass Save pays a different rate for a whole-home system and for a
                  system that keeps the boiler or furnace. If you are not sure, we
                  use the lower partial-home rate.
                </p>
              </div>
            ) : null}

            <div>
              <label htmlFor={ids.income} className="block text-sm font-medium">
                Household income, as a share of area median income
              </label>
              <select
                id={ids.income}
                value={form.income}
                onChange={(e) => update("income", e.target.value as IncomeTier)}
                className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2"
              >
                {INCOMES.map((tier) => (
                  <option key={tier.value} value={tier.value}>
                    {tier.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-neutral-500">
                Some state programs only pay below 80% or 150% of area median
                income. If you pick &quot;rather not say&quot;, we list those
                programs but leave them out of the total.
              </p>
            </div>

            {error ? (
              <p id={ids.sizeError} role="alert" className="text-sm text-red-700">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              className="w-full rounded-lg bg-[var(--color-accent)] px-4 py-3 text-base font-semibold text-white hover:bg-[#0b5637] sm:w-auto"
            >
              Calculate my cost
            </button>
          </div>
        </form>

        <div ref={resultsRef} className="scroll-mt-4">
          {result ? <Results result={result} /> : null}
        </div>

        <AdSlot placement="in-content" />
        <QuoteCta />
      </div>

      <aside className="hidden space-y-4 lg:block">
        <AdSlot placement="sidebar" />
        <div className="rounded-xl border border-[var(--color-line)] bg-white p-4 text-sm">
          <h2 className="font-semibold">Why this is not a quote</h2>
          <p className="mt-1 text-neutral-600">
            The range comes from published project costs, then moves with your
            system size and the local installer wage. Ductwork, electrical
            upgrades and permits are not in it.
          </p>
          <Link
            href="/heat-pump-cost-data/"
            className="mt-2 inline-block underline hover:no-underline"
          >
            See every number and source
          </Link>
        </div>
      </aside>
    </div>
  );
}
