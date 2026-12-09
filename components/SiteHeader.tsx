import Link from "next/link";

const links = [
  { href: "/heat-pump-cost-calculator/", label: "Cost calculator" },
  { href: "/heat-pump-rebate/", label: "Rebate finder" },
  { href: "/heat-pump-cost-data/", label: "Data" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-[var(--color-line)] bg-white">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span
            aria-hidden="true"
            className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--color-accent)] text-sm font-bold text-white"
          >
            $
          </span>
          <span className="text-base">Heat Pump Cost</span>
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap items-center gap-x-1 gap-y-0 text-sm">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="whitespace-nowrap rounded-md px-2.5 py-1.5 text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
