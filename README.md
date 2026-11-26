[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/isyaweb-a11y/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/isyaweb-a11y/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# RumahAnggaran — Household Budget

One Jakarta household's honest budget: the Hartono family (2 adults, 2 children),
Rp 12.5 million take-home a month, every rupiah planned, spent and tracked.
It runs entirely from its own static files, offline, on a desktop or a phone,
with no network request, no account and no tracking.

## What it shows

- **Dashboard** — take-home pay, spent so far, still to spend, November savings;
  a donut of the December plan, a 3-month spending-vs-saving trend, plan-vs-actual
  by category, biggest spending and the latest expenses.
- **Monthly budget** — the December plan, editable in place (totals update at
  once, and the plan can be saved in the browser), with the September–November
  actuals it was built from and a bar chart of November spending.
- **Expenses** — the December ledger (16 recorded expenses). Add one and the
  dashboard, budget table and list all update; filter by category; download as CSV.
- **Savings goals** — emergency fund, school fees, motorbike replacement and a
  family trip, each with progress, months to go and the monthly split that funds them.
- **Calculators** — 50/30/20 split, emergency-fund target and a debt-payoff
  comparison (snowball vs avalanche), all live from the family's own numbers.
- **Guides** — four short guides written from the family's own year of budgeting,
  each with a number on it, plus sources and methods.

## Figures

Household figures are the family's own records for September–December 2026,
rounded to the nearest Rp 10,000. Benchmarks: BPS Susenas 2024, Bank Indonesia
household survey 2024, OJK financial-literacy guidance. RumahAnggaran is an
independent demo household and is not affiliated with BPS, Bank Indonesia or OJK.

## Run it

```sh
node serve.ts        # http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to
the output directory and writes `dossier.json` with the vendored
`vendor/makefun-frontend.ts` library.

## Layout

- `app/index.html` — the shell: header nav, `#app`, footer
- `app/main.js` — hash routes, chart wiring and every control (plan editing,
  expense form, CSV, filters, calculators, localStorage)
- `app/views.js` — HTML for the six pages
- `app/data.js` — the household, plan, 3 months of actuals, expenses, goals,
  benchmarks and guides
- `app/charts.js` — dependency-free canvas charts (bar, donut, trend)
- `app/style.css` — the ledger look: paper white, deep green, one warm accent
- `screenshots/` — 4 real renders of the site in Chrome (3 desktop, 1 phone)
