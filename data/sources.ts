/**
 * Shared source + date types.
 *
 * RULE FOR THIS PROJECT: every published figure carries a source URL and the
 * date a human last read that page. If a figure has no source, it does not go
 * on the site. Unverified items live in lib/unverified.ts and the README.
 */

export type Source = {
  /** Human-readable publisher, e.g. "IRS". */
  name: string;
  /** Exact page the figure came from. */
  url: string;
};

export type Dated = {
  /** ISO date (YYYY-MM-DD) the source page was read. */
  checkedAt: string;
};

export function formatCheckedDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  if (!y || !m || !d) return iso;
  return `${months[m - 1]} ${d}, ${y}`;
}

export function usd(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}
