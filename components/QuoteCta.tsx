/**
 * Lead-generation placeholder.
 *
 * The owner can attach a lead network by setting NEXT_PUBLIC_LEAD_URL at build
 * time. Until then the card says so plainly. No fake installers, no fake
 * reviews, no fake "average savings" claims.
 */
export function QuoteCta() {
  const leadUrl = process.env.NEXT_PUBLIC_LEAD_URL;

  return (
    <section
      id="get-quotes"
      aria-labelledby="quotes-heading"
      className="rounded-xl border border-[var(--color-line)] bg-white p-4 sm:p-5"
    >
      <h2 id="quotes-heading" className="text-lg font-semibold">
        Get quotes from local installers
      </h2>
      <p className="mt-1 text-sm text-neutral-600">
        Prices move a lot between contractors. Get at least three written quotes
        for the same equipment and scope.
      </p>
      {leadUrl ? (
        <a
          href={leadUrl}
          className="mt-4 inline-block rounded-lg bg-[var(--color-accent)] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0b5637]"
          target="_blank"
          rel="noreferrer noopener"
        >
          Request quotes
        </a>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 p-3">
          <p className="text-sm text-neutral-600">
            Not connected yet. This button is a placeholder, so we do not send
            your details anywhere.
          </p>
          <button
            type="button"
            disabled
            aria-describedby="quotes-placeholder-note"
            className="mt-3 inline-block cursor-not-allowed rounded-lg bg-neutral-200 px-4 py-3 text-sm font-semibold text-neutral-500"
          >
            Request quotes
          </button>
          <p id="quotes-placeholder-note" className="mt-2 text-xs text-neutral-500">
            No installer is a partner of this site yet. This site stores nothing
            about you.
          </p>
        </div>
      )}
    </section>
  );
}
