# Heat Pump Cost After Rebates

A small static site that answers one question: **what will a heat pump cost me
after rebates?**

Four pages:

| Route | What it does |
| --- | --- |
| `/` | Home: ZIP entry, links to the tools, "how the numbers work" with sources |
| `/heat-pump-cost-calculator` | Installed cost range, rebates, net cost, line by line |
| `/heat-pump-rebate` | ZIP rebate finder: amount, who qualifies, source, date checked |
| `/heat-pump-cost-data` | Every cost, wage and rebate figure with its source |

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export into out/
npm run typecheck
```

`npm run build` writes plain HTML/CSS/JS to `out/`. Upload that folder to any
static host. There is no server, no database and no login, and no runtime API
call.

## Hosting

Cloudflare Pages is the main host. Connect the `main` branch of this repository
with these settings:

| Setting | Value |
| --- | --- |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Build output directory | `out` |
| Node version | 22 (`.nvmrc`; set `NODE_VERSION=22` if Cloudflare asks) |
| Environment variables | none |

There is a backup workflow at `.github/workflows/deploy-pages.yml`. It builds the
same export and deploys it to GitHub Pages on every push to `main`. To use it, set
**Settings → Pages → Source** to **GitHub Actions**. The site is then at
`https://anthony-de.github.io/heat-pump-cost-rebate/`. The workflow sets
`NEXT_PUBLIC_BASE_PATH` so assets and links work under that sub-path. The first run
builds the site, then stops at **Configure Pages** until you set that source. That
setting needs repository admin, so the workflow cannot do it. GitHub Pages is only
the backup; use Cloudflare for the public site.

## Where the data lives

- `data/incentives.ts` — **the one typed incentive file.** Every record has
  `amountLabel` (publisher wording), `calculation`, `incomeTiers`, `status`,
  `eligibility`, `source` and `checkedAt`. Year-specific terms go in `yearTerms`;
  utility-specific terms go in `utilityTerms`. A record with `utilities` applies
  only to those utility IDs; omit it for statewide programs. A year the publisher
  has not priced goes in `amountNotPosted`. Only `open` records with a calculable
  amount for the selected year enter a total.
- `data/utilities.ts` — utility choices by state for programs that belong to one
  company or one Mass Save Sponsor.
- `data/costs.ts` — installed cost model constants and the published anchors.
- `data/states.ts` — ZIP prefix ranges, wage areas, BLS median wages.
- `data/source-registry.ts` — every source URL in one place.
- `lib/unverified.ts` — everything we could not verify. Shown on the data page.
- `lib/calculator.ts` — pure functions: cost estimate, incentive matching.
- `lib/zip.ts` — ZIP prefix to state and wage area. Bundled, no network.
- `lib/dsire.ts` — adapter for the future DSIRE API.

### Cost model in one paragraph

Base range $12,000 / $20,000 / $28,000 for a whole-home ducted replacement in an
existing home (NEEP, 2024 dollars), used at a 3-ton reference size. Multiply by
the CPI-U factor (337.511 / 313.689 = 1.076; BLS series CUUR0000SA0; 2024 annual
average to October 2026) to get October 2026 dollars. Then multiply by `tons / 3`.
Then move the labor share (28%, from Massachusetts invoice data) by the ratio of
the local installer median wage to the national median ($61,010, BLS OEWS May
2025). Round to $100. The result is labelled an estimate everywhere.

The model is built for 1.5 to 6 tons. The calculator never caps the size: it uses
the real tonnage, rounds to the nearest half ton, and shows a warning when the
size is outside that band, because the straight-line scaling is then an
extrapolation. Square footage converts to tons at 500 sq ft per ton (DOE calls
400 to 500 a common estimate) and is not capped either. Fuel type does not change
the cost estimate; it changes rebate eligibility.

### Adding a state

1. Add the state code to `StateCode` and a `StateInfo` entry in `data/states.ts`
   with its ZIP prefix ranges and a wage area. Add the wage area to `WAGE_AREAS`
   with the BLS May 2025 median annual wage for SOC 49-9021 and the URL you read.
2. Add the state's utilities to `data/utilities.ts` if a program belongs to one
   utility or sponsor, and list those IDs in the program's `utilities` field.
3. Add each state and utility program to `data/incentives.ts`. Use the
   publisher's own wording in `amountLabel`. Set `status` to `open`, `closed`,
   `paused` or `not_launched`. Add `source` and `checkedAt`. Set a per-ton
   `cap` only when the publisher states one; omit it when they publish no cap
   (Xcel Energy does not), and the project cost is then the only limit.
4. Put programs that pay for the same measure in the same `group`. Only the
   largest applicable one is counted, because stacking rules are unverified.
5. Check `/heat-pump-cost-data` and the calculator with a real ZIP.

### Adding the DSIRE API later

DSIRE is the NC Clean Energy Technology Center database: paid subscription, JSON,
ZIP matching, all 50 states. We do not call it and have no key.

1. Buy a key. Do not put it in the browser: the site is a static export.
2. Fetch at build time in a script, map records with `toIncentive()` in
   `lib/dsire.ts`, and write a generated JSON or TS file.
3. Point `data/incentives.ts` at the generated file. Keep `source` and
   `checkedAt` on every record.
4. Keep the five hand-checked states as a comparison until the DSIRE records
   match them.

`createDsireProvider()` throws on purpose. It must not return fixture data.

### URL parameters

Results are shareable. The calculator writes and reads:

```
?zip=80202&utility=co-xcel&sqft=1800&fuel=gas&replacing=1&income=moderate&design=unsure&year=2026
```

Use `tons=3` instead of `sqft`. `utility` is a utility ID from
`data/utilities.ts`, such as `co-xcel` or `ma-eversource`, or `other` /
`unsure`. A utility program counts only when the selected utility is one it
serves. Without it, those programs are listed but not counted. `year` is `2026`
or `2027`, and changes which rebate amounts apply. A program with no published
amount for that year is listed but not counted. `income` is `low`, `moderate`,
`above` or `unknown`. `design` is `whole-home`, `partial` or `unsure`, and only
changes the result in Massachusetts, where Mass Save pays a different rate for a
whole-home system and for one that keeps the old system as backup. The rebate
finder uses `?zip=80202&income=low`. It also accepts `year` and passes it to the
calculator.

### Ads and the quote button

- `components/AdSlot.tsx` renders **nothing** unless `NEXT_PUBLIC_AD_NETWORK` is
  set at build time. Three placements: `top`, `in-content`, `sidebar` (desktop
  only).
- `components/QuoteCta.tsx` shows a disabled placeholder until
  `NEXT_PUBLIC_LEAD_URL` is set at build time.

No fake testimonials, reviews, installers or savings figures are anywhere in the
project.

## What we verified, and what changed

We read these pages on **2026-12-09**:

- IRS 25C page and the IRS OBBB FAQ. **The federal 25C credit no longer applies
  to property placed in service after December 31, 2025.** The site therefore
  shows `$0` for a 2026 or later installation, with the IRS text and the 30% /
  $1,200 / $2,000 rules as history. This was a change from the original brief,
  which assumed the credit was still live.
- DOE Home Energy Rebates page (status, HOMES and HEEHR names and caps).
- NYS Clean Heat all rebates and the six utilities named in its heat pump
  record (Central Hudson, Con Edison, National Grid, NYSEG, Orange & Rockland
  and RG&E); National Fuel Gas is a sponsor but is not listed for this rebate.
  The page gives Con Edison $10,000 ($11,000 in a Disadvantaged Community),
  Central Hudson $12,000, National Grid and Orange & Rockland $12,000/$14,000,
  and NYSEG and RG&E $12,000/$13,000. NYSERDA EmPower+.
- Mass Save air source heat pumps (2026 whole-home, partial-home and basic
  amounts, plus the published 2027 whole-home and partial-home rates of $2,350
  and $1,000 per ton, both capped at $7,500), its sponsor list (Berkshire Gas,
  Cape Light Compact, Eversource, Liberty, National Grid and Unitil), and the
  enhanced-offer income limits.
- Consumers Energy and DTE heat pump rebates in Michigan.
- California Energy Commission IRA rebate page (HEEHRA Phase I fully reserved).
- Colorado Energy Office heat pump tax credit and single-family HEAR pages.
- Xcel Energy's 2026 Colorado residential rebate summary, effective Oct 1, 2026
  (per-ton heat pump amounts, the natural gas bonus, and the Dec 31, 2026
  invoice deadline), plus the Xcel Colorado heat pump page.
- Michigan EGLE MiHER pages (amounts, income tiers, district suspension).
- DTE Energy heat pump rebates.
- NEEP market assessment Table 8 (installed costs).
- Massachusetts EEAC invoice study Table 38 ($6,560/ton; 28% labor).
- BLS OEWS May 2025 wages for SOC 49-9021, read via O*NET OnLine local wage
  tables, national and the five states plus their large metros.
- BLS CPI-U series CUUR0000SA0, all items, U.S. city average, not seasonally
  adjusted: 2024 annual average 313.689 and October 2026 337.511. The factor is
  1.076. October 2026 was the latest month published when we checked.

## What we could not verify

Also shown on `/heat-pump-cost-data`. Full list in `lib/unverified.ts`:

- 2027 amounts for Xcel Energy Colorado, the Colorado heat pump tax credit and
  the Mass Save basic rebate. These publishers have not posted them.
- Whether each state has applied DOE Program Notice 26-2 (no fuel-switching).
- TECH Clean California San Fernando Valley amounts and ZIP list.
- Any consumer HOMES rebate in New York.
- Massachusetts HEAR / HOMES launch dates and amounts.
- Utility territory by ZIP code. We do not bundle a map; the user picks the
  utility from the list a program covers.
- A home with different electric and gas utilities. The calculator asks for one
  utility; pick the one named in the rebate you want to check.
- Stacking rules between programs.
- City and county rebates.
- Rebates from utilities that are not in the utility list. The form's "Other
  utility" choice covers them, but the site does not have their programs.
- Electrical panel upgrade cost (about $2,400 in one secondary report; source not
  read).
- A ductless and first-time-install cost model.
- A construction-specific price index for heat pump work. We use the general
  CPI-U (all items).
- Any AHRI certificate requirement for 25C.
- Area median income by ZIP (HUD lookup not built; the user picks a tier).

## What the owner needs to do

1. Keep the federal credit shown as ended. The calculator now has a 2026/2027
   install year; a 2025 mode would need a third year and the 2025 amounts.
2. Attach an installer lead network and set `NEXT_PUBLIC_LEAD_URL`.
3. Attach an ad network and set `NEXT_PUBLIC_AD_NETWORK` / `NEXT_PUBLIC_AD_CLIENT`,
   then add the script in `app/layout.tsx`.
4. Get a DSIRE key if they want all 50 states, and run the adapter at build time.
5. Clear the items in `lib/unverified.ts` with real sources, or ask a contractor
   partner for current numbers.
6. Get the project reviewed by someone who knows tax and program rules before
   promoting it. The site says "estimate, not a quote" but it still gives advice
   about money.
