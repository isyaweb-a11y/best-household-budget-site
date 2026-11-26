// HTML for every page of RumahAnggaran, built from data.js. Every value that
// comes from user input is escaped before it goes into the page.

import { allExpenses, BENCHMARKS, CATEGORIES, effectivePlan, GOALS, GUIDES, HISTORY, HOUSEHOLD, rupiah, shortRupiah } from './data.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const NAV = [
  { href: '#/', label: 'Dashboard' },
  { href: '#/budget', label: 'Monthly budget' },
  { href: '#/expenses', label: 'Expenses' },
  { href: '#/savings', label: 'Savings goals' },
  { href: '#/tools', label: 'Calculators' },
  { href: '#/guides', label: 'Guides' },
];

const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
export const plannedTotal = () => effectivePlan().reduce((s, p) => s + p.planned, 0);
export const spentSoFar = (list) => list.reduce((s, e) => s + e.amount, 0);
export function monthTotals(month) {
  const out = {};
  CATEGORIES.forEach((c) => { out[c.id] = 0; });
  HISTORY.forEach((h) => { if (h.month === month) CATEGORIES.forEach((c) => { out[c.id] = h[c.id] || 0; }); });
  return out;
}

function money(n) { return rupiah(n); }

function progressBar(pct, color) {
  const p = Math.max(0, Math.min(100, pct));
  return `<div class="bar"><span style="width:${p}%;background:${color}"></span></div>`;
}

function monthTotal(h) {
  return CATEGORIES.reduce((s, c) => s + (h[c.id] || 0), 0);
}

export function dashboard() {
  const dec = allExpenses();
  const spent = spentSoFar(dec);
  const left = HOUSEHOLD.takeHome - spent;
  const byCat = {};
  CATEGORIES.forEach((c) => { byCat[c.id] = 0; });
  dec.forEach((e) => { byCat[e.cat] = (byCat[e.cat] || 0) + e.amount; });
  const top = [...CATEGORIES].sort((a, b) => byCat[b.id] - byCat[a.id]).slice(0, 3);
  const rows = effectivePlan().map((p) => {
    const c = catById[p.cat];
    const spentCat = byCat[p.cat] || 0;
    const pct = Math.round((spentCat / p.planned) * 100);
    return `<tr><td><span class="dot" style="background:${c.color}"></span>${esc(c.label)}</td>
      <td class="num">${money(spentCat)}</td><td class="num">${money(p.planned)}</td>
      <td>${progressBar(pct, pct > 100 ? '#b91c1c' : c.color)}<small>${pct}% of plan</small></td></tr>`;
  }).join('');
  const recent = [...dec].slice(-5).reverse().map((e) => `<li><span class="dot" style="background:${catById[e.cat].color}"></span>
    <span>${esc(e.label)}</span><span class="num">${money(e.amount)}</span><time>${e.date.slice(5)}</time></li>`).join('');
  const nov = HISTORY[2];
  const novTotal = monthTotal(nov);
  return `<section class="hero">
    <p class="kicker">Keluarga Hartono · Jakarta · December 2026</p>
    <h1>Know where every rupiah goes.</h1>
    <p class="lede">One household, one honest budget: Rp 12.5 million a month in, every rupiah
    planned, spent and tracked — no bank login, no app install, nothing leaves this browser.</p>
    <div class="stats">
      <div class="stat"><span>Take-home pay</span><strong>${money(HOUSEHOLD.takeHome)}</strong><small>3 income sources</small></div>
      <div class="stat"><span>Spent so far (1–15 Dec)</span><strong>${money(spent)}</strong><small>${Math.round((spent / HOUSEHOLD.takeHome) * 100)}% of income</small></div>
      <div class="stat"><span>Still to spend</span><strong>${money(left)}</strong><small>Plan totals ${shortRupiah(plannedTotal())}</small></div>
      <div class="stat"><span>Saved in November</span><strong>${money(nov.savings)}</strong><small>of ${money(novTotal)} spent</small></div>
    </div></section>
  <section class="grid2">
    <div class="card"><h2>December plan by category</h2>
      <canvas id="donut" aria-label="Donut chart of the December budget plan"></canvas>
      <p class="hint">Needs 55% · wants 25% · savings 20% — the 50/30/20 rule, tuned for Jakarta rent.</p></div>
    <div class="card"><h2>Last 3 months: spending vs saving</h2>
      <canvas id="trend" aria-label="Line chart of spending and saving, September to November"></canvas>
      <p class="hint">Food is the swing category: Rp 2.54jt in October, Rp 2.72jt in November. See <a href="#/expenses">Expenses</a> for why.</p></div>
  </section>
  <section class="card"><h2>December so far — plan vs actual</h2>
    <table><thead><tr><th>Category</th><th>Spent</th><th>Planned</th><th>Progress</th></tr></thead><tbody>${rows}</tbody></table></section>
  <section class="grid2">
    <div class="card"><h2>Biggest spending so far</h2><ol class="rank">${top.map((c, i) => `<li><b>${i + 1}.</b> ${esc(c.label)} — <span class="num">${money(byCat[c.id])}</span></li>`).join('')}</ol>
    <p class="hint">Housing is rent, paid on the 1st. Food is the one the family can still move this month.</p></div>
    <div class="card"><h2>Latest expenses</h2><ul class="feed">${recent}</ul><p><a href="#/expenses">See all ${dec.length} December expenses →</a></p></div>
  </section>
  <section class="card"><h2>How this household compares</h2>
    <ul class="bench">${BENCHMARKS.map((b) => `<li><strong>${esc(b.value)}</strong> — ${esc(b.label)}<br><small>${esc(b.note)}</small></li>`).join('')}</ul></section>`;
}

export function budget() {
  const plan = effectivePlan();
  const spentAll = allExpenses();
  const rows = plan.map((p) => {
    const c = catById[p.cat];
    const spentCat = spentAll.filter((e) => e.cat === p.cat).reduce((s, e) => s + e.amount, 0);
    const remaining = p.planned - spentCat;
    return `<tr><td><span class="dot" style="background:${c.color}"></span>${esc(c.label)}<br><small>${esc(p.note)}</small></td>
      <td><label class="sr" for="plan-${p.cat}">Planned for ${esc(c.label)}</label>
      <input id="plan-${p.cat}" class="plan-input" type="number" min="0" step="50000" value="${p.planned}" data-cat="${p.cat}"> </td>
      <td class="num" data-spent="${p.cat}">${money(spentCat)}</td>
      <td class="num" data-left="${p.cat}">${remaining >= 0 ? money(remaining) : '−' + money(-remaining)}</td></tr>`;
  }).join('');
  const histRows = HISTORY.map((h) => `<tr><td>${h.month}</td>${CATEGORIES.map((c) => `<td class="num">${shortRupiah(h[c.id] || 0)}</td>`).join('')}<td class="num"><strong>${shortRupiah(monthTotal(h))}</strong></td></tr>`).join('');
  return `<h1>Monthly budget — December 2026</h1>
  <p class="lede">Edit any planned amount and the totals below update at once. The plan is built
  from the family's real spending, not a template: September–November actuals are underneath it.</p>
  <section class="card"><h2>The plan</h2>
    <table><thead><tr><th>Category</th><th>Planned (Rp)</th><th>Spent so far</th><th>Left</th></tr></thead><tbody>${rows}</tbody>
    <tfoot><tr><td><strong>Total</strong></td><td class="num"><strong id="plan-total">${money(plannedTotal())}</strong></td>
    <td class="num"><strong>${money(spentSoFar(spentAll))}</strong></td>
    <td class="num"><strong id="plan-left">${money(plannedTotal() - spentSoFar(spentAll))}</strong></td></tr></tfoot></table>
    <p class="hint">Take-home pay ${money(HOUSEHOLD.takeHome)} — unassigned: <strong id="unassigned">${money(HOUSEHOLD.takeHome - plannedTotal())}</strong>. Give every rupiah a job, or it gets spent by accident.</p>
    <p><button id="reset-plan" type="button">Reset to the December plan</button>
    <button id="save-plan" type="button">Save my plan in this browser</button> <span id="plan-saved" role="status"></span></p></section>
  <section class="card"><h2>Where the plan came from — actuals, Sep–Nov 2026</h2>
    <canvas id="bars" aria-label="Bar chart of spending by category in November"></canvas>
    <div class="tablewrap"><table><thead><tr><th>Month</th>${CATEGORIES.map((c) => `<th>${esc(c.label.split(' ')[0])}</th>`).join('')}<th>Total</th></tr></thead><tbody>${histRows}</tbody></table></div>
    <p class="hint">November ran Rp 180,000 over on food and Rp 150,000 over on school costs — that is why December's food plan is Rp 2.6jt, not Rp 2.5jt.</p></section>
  <section class="card"><h2>Income — where it comes from</h2>
    <ul class="bench">${HOUSEHOLD.incomeSources.map((s) => `<li><strong>${money(s.amount)}</strong> — ${esc(s.label)}</li>`).join('')}</ul>
    <p class="hint">Tutoring income varies (Rp 600,000–1,100,000 a month); the plan counts only Rp 900,000 of it and treats the rest as a bonus to savings.</p></section>`;
}

export function expenses() {
  const list = allExpenses();
  const rows = [...list].reverse().map((e) => `<tr><td>${e.date}</td>
    <td><span class="dot" style="background:${catById[e.cat].color}"></span>${esc(catById[e.cat].label)}</td>
    <td>${esc(e.label)}</td><td class="num">${money(e.amount)}</td></tr>`).join('');
  const options = CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('');
  return `<h1>Expenses — December 2026</h1>
  <p class="lede">${list.length} expenses recorded so far, ${money(spentSoFar(list))} in total.
  Add one below and the dashboard, the budget table and this list all update — everything is stored in this browser only.</p>
  <section class="card"><h2>Add an expense</h2>
    <form id="expense-form">
      <label>Date <input type="date" id="exp-date" value="2026-12-16" required></label>
      <label>Category <select id="exp-cat">${options}</select></label>
      <label>What was it? <input type="text" id="exp-label" placeholder="e.g. Weekly shop — Super Indo" maxlength="80" required></label>
      <label>Amount (Rp) <input type="number" id="exp-amount" min="1000" step="1000" placeholder="150000" required></label>
      <button type="submit">Add expense</button>
    </form><p id="exp-msg" role="status"></p></section>
  <section class="card"><h2>All December expenses</h2>
    <p><button id="csv-btn" type="button">Download as CSV</button>
    <label>Filter: <select id="exp-filter"><option value="">All categories</option>${options}</select></label></p>
    <div class="tablewrap"><table id="exp-table"><thead><tr><th>Date</th><th>Category</th><th>What</th><th>Amount</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
}

export function savings() {
  const cards = GOALS.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    const left = g.target - g.saved;
    const months = Math.max(1, Math.ceil(left / 450000));
    return `<article class="goal"><h3>${esc(g.title)}</h3>
      <p class="bignum">${money(g.saved)} <small>of ${money(g.target)}</small></p>
      ${progressBar(pct, '#2e6f5e')}<p><strong>${pct}%</strong> saved — ${money(left)} to go</p>
      <p class="hint">${esc(g.note)} At Rp 450,000 a month, about ${months} more month${months === 1 ? '' : 's'}.</p></article>`;
  }).join('');
  const totalSaved = GOALS.reduce((s, g) => s + g.saved, 0);
  const totalTarget = GOALS.reduce((s, g) => s + g.target, 0);
  return `<h1>Savings goals</h1>
  <p class="lede">${money(totalSaved)} saved toward ${money(totalTarget)} of goals. The emergency fund
  comes first — the other three wait their turn if money gets tight, and the family says so out loud.</p>
  <section class="goals">${cards}</section>
  <section class="card"><h2>How the savings are split each month</h2>
    <ul class="bench">
      <li><strong>Rp 1,200,000</strong> — Emergency fund (until it reaches Rp 37.5jt)</li>
      <li><strong>Rp 450,000</strong> — Motorbike replacement</li>
      <li><strong>Rp 400,000</strong> — School fees, new year</li>
      <li><strong>Rp 300,000</strong> — Family trip to Yogyakarta</li>
    </ul>
    <p class="hint">Total Rp 2,350,000 — exactly the savings line in the December plan. When the emergency fund is full in June 2027, its Rp 1.2jt moves to the motorbike goal.</p></section>
  <section class="card"><h2>The rule the family follows</h2>
    <p>Pay yourself first: the Rp 2,350,000 moves to savings accounts on payday, before any spending. What is left is the budget — not the other way round. In October the family saved Rp 2,430,000; in November Rp 2,160,000, when school costs ran over.</p></section>`;
}

export function tools() {
  return `<h1>Budget calculators</h1>
  <p class="lede">Three tools the family actually uses, with their own numbers already filled in. Change any figure and the answer updates.</p>
  <section class="grid2">
    <div class="card"><h2>50/30/20 split</h2>
      <label>Monthly take-home pay (Rp) <input type="number" id="split-income" value="12500000" min="0" step="100000"></label>
      <div id="split-out" class="calc-out"></div>
      <p class="hint">Needs 50% · wants 30% · savings 20%. This family runs 55/25/20 because Jakarta rent is high — use the split that fits your rent, not the textbook's.</p></div>
    <div class="card"><h2>Emergency fund</h2>
      <label>Essential spending per month (Rp) <input type="number" id="ef-monthly" value="7800000" min="0" step="100000"></label>
      <label>Months to cover <input type="number" id="ef-months" value="3" min="1" max="12"></label>
      <label>Already saved (Rp) <input type="number" id="ef-saved" value="24100000" min="0" step="100000"></label>
      <div id="ef-out" class="calc-out"></div>
      <p class="hint">OJK guidance: 3–6 months of essential spending in cash, in a separate account you can reach in a day.</p></div>
  </section>
  <section class="card"><h2>Debt payoff — snowball vs avalanche</h2>
    <p class="lede">Two real debts this household carried in 2025, now paid off. Enter your own and see which order costs less.</p>
    <label>Debt 1 — balance (Rp) <input type="number" id="debt1-bal" value="4500000" min="0" step="100000"></label>
    <label>Debt 1 — interest per year (%) <input type="number" id="debt1-rate" value="24" min="0" step="0.5"></label>
    <label>Debt 2 — balance (Rp) <input type="number" id="debt2-bal" value="12000000" min="0" step="100000"></label>
    <label>Debt 2 — interest per year (%) <input type="number" id="debt2-rate" value="12" min="0" step="0.5"></label>
    <label>Extra payment per month (Rp) <input type="number" id="debt-extra" value="1500000" min="0" step="100000"></label>
    <div id="debt-out" class="calc-out"></div>
    <p class="hint">Avalanche (highest rate first) almost always costs less; snowball (smallest balance first) wins when you need a quick victory to stay motivated. This family used the avalanche and cleared both in 11 months.</p></section>`;
}

export function guides() {
  const items = GUIDES.map((g) => `<article class="guide" id="guide-${g.slug}"><h2>${esc(g.title)}</h2><p>${esc(g.body)}</p></article>`).join('');
  return `<h1>Guides — what actually worked</h1>
  <p class="lede">Four short guides written from this family's own year of budgeting: what they tried,
  what it saved, and what they would do differently. No generic advice — every tip has a number on it.</p>
  <section class="guides">${items}</section>
  <section class="card"><h2>Sources &amp; methods</h2>
    <p>Household figures are the Hartono family's own records for September–December 2026, rounded to the nearest Rp 10,000.
    Benchmarks come from BPS Susenas 2024, Bank Indonesia's household survey 2024 and OJK financial-literacy guidance.
    RumahAnggaran stores everything in this browser (localStorage) — no account, no server, no tracking.
    It is an independent demo household, not affiliated with BPS, Bank Indonesia or OJK.</p>
    <p><a href="#/">Back to the dashboard →</a></p></section>`;
}

export function missing() {
  return `<h1>Page not found</h1><p>There is no page at this address. <a href="#/">Back to the dashboard</a>.</p>`;
}
