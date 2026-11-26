// RumahAnggaran: a household budget site on hash routes. The data lives in
// data.js, the pages in views.js, the charts in charts.js; this file wires them
// together and owns every control on the page.
//
//   #/            dashboard (plan vs actual, charts, latest expenses)
//   #/budget      the monthly plan, editable, with 3 months of actuals
//   #/expenses    the expense ledger: add, filter, download as CSV
//   #/savings     savings goals and the monthly split
//   #/tools       50/30/20, emergency-fund and debt-payoff calculators
//   #/guides      guides written from the family's own year of budgeting
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture. Extra expenses the
// visitor adds are kept in localStorage under "rumahanggaran-expenses-v1"
// and merged with the December ledger; the saved budget plan lives under
// "rumahanggaran-plan-v1". Nothing leaves the browser.

import { allExpenses, CATEGORIES, effectivePlan, HISTORY, HOUSEHOLD, loadExtraExpenses, rupiah } from './data.js';
import { barChart, donutChart, trendChart } from './charts.js';
import { budget, dashboard, expenses, guides, missing, NAV, savings, tools } from './views.js';

const app = document.getElementById('app');
const nav = document.getElementById('nav');
let lastExpenseMsg = '';

function money(n) { return rupiah(n); }

function drawDashboard() {
  const donut = document.getElementById('donut');
  if (donut) {
    const plan = effectivePlan();
    const shortLabel = { housing: 'Housing', food: 'Food', transport: 'Transport', utilities: 'Utilities', education: 'School', health: 'Health', fun: 'Fun', savings: 'Savings' };
    donutChart(donut, plan.map((p) => {
      const c = CATEGORIES.find((x) => x.id === p.cat);
      return { label: shortLabel[p.cat] || c.label, value: p.planned, color: c.color };
    }));
  }
  const trend = document.getElementById('trend');
  if (trend) {
    const months = HISTORY.map((h) => h.month.slice(0, 3) + ' ' + h.month.slice(4));
    const spend = HISTORY.map((h) => CATEGORIES.reduce((s, c) => s + (h[c.id] || 0), 0) - h.savings);
    const save = HISTORY.map((h) => h.savings);
    trendChart(trend, months, [
      { label: 'Spent (excl. savings)', color: '#c2703d', values: spend },
      { label: 'Saved', color: '#2e6f5e', values: save },
    ]);
  }
}

function drawBudget() {
  const bars = document.getElementById('bars');
  if (bars) {
    const nov = HISTORY[2];
    barChart(bars, CATEGORIES.map((c) => ({ label: c.label.split(' ')[0], value: nov[c.id] || 0, color: c.color })));
  }
  document.querySelectorAll('.plan-input').forEach((input) => {
    input.addEventListener('input', () => {
      const plan = effectivePlan();
      const row = plan.find((p) => p.cat === input.dataset.cat);
      if (row) row.planned = Math.max(0, Number(input.value) || 0);
      const total = plan.reduce((s, p) => s + p.planned, 0);
      const spent = allExpenses().reduce((s, e) => s + e.amount, 0);
      const totalEl = document.getElementById('plan-total');
      if (totalEl) totalEl.textContent = money(total);
      const leftEl = document.getElementById('plan-left');
      if (leftEl) leftEl.textContent = money(total - spent);
      const un = document.getElementById('unassigned');
      if (un) un.textContent = money(HOUSEHOLD.takeHome - total);
      const spentCell = document.querySelector(`[data-spent="${input.dataset.cat}"]`);
      const leftCell = document.querySelector(`[data-left="${input.dataset.cat}"]`);
      if (spentCell && leftCell) {
        const spentCat = allExpenses().filter((e) => e.cat === input.dataset.cat).reduce((s, e) => s + e.amount, 0);
        const rem = row.planned - spentCat;
        leftCell.textContent = rem >= 0 ? money(rem) : '−' + money(-rem);
      }
    });
  });
  const reset = document.getElementById('reset-plan');
  if (reset) reset.addEventListener('click', () => {
    localStorage.removeItem('rumahanggaran-plan-v1');
    render();
  });
  const save = document.getElementById('save-plan');
  if (save) save.addEventListener('click', () => {
    const out = {};
    document.querySelectorAll('.plan-input').forEach((input) => { out[input.dataset.cat] = Number(input.value) || 0; });
    localStorage.setItem('rumahanggaran-plan-v1', JSON.stringify(out));
    const msg = document.getElementById('plan-saved');
    if (msg) msg.textContent = 'Saved in this browser.';
  });
}

function expenseRows(list) {
  return list.slice().reverse().map((e) => {
    const c = CATEGORIES.find((x) => x.id === e.cat) || CATEGORIES[0];
    return `<tr><td>${e.date}</td><td><span class="dot" style="background:${c.color}"></span>${c.label}</td><td>${e.label.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`)}</td><td class="num">${money(e.amount)}</td></tr>`;
  }).join('');
}

function drawExpenses() {
  const form = document.getElementById('expense-form');
  if (form) form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const date = document.getElementById('exp-date').value;
    const cat = document.getElementById('exp-cat').value;
    const label = document.getElementById('exp-label').value.trim();
    const amount = Number(document.getElementById('exp-amount').value);
    const msg = document.getElementById('exp-msg');
    if (!date || !label || !(amount > 0)) {
      if (msg) msg.textContent = 'Fill in every field — amount must be more than zero.';
      return;
    }
    const extra = loadExtraExpenses();
    extra.push({ date, cat, label, amount });
    localStorage.setItem('rumahanggaran-expenses-v1', JSON.stringify(extra));
    // render() rebuilds the page, so keep the confirmation to show afterwards.
    lastExpenseMsg = `Added ${money(amount)} for ${label}.`;
    form.reset();
    document.getElementById('exp-date').value = '2026-12-16';
    render();
  });
  const msg = document.getElementById('exp-msg');
  if (msg && lastExpenseMsg) {
    msg.textContent = lastExpenseMsg;
    lastExpenseMsg = '';
  }
  const filter = document.getElementById('exp-filter');
  if (filter) filter.addEventListener('change', () => {
    const list = filter.value ? allExpenses().filter((e) => e.cat === filter.value) : allExpenses();
    const body = document.querySelector('#exp-table tbody');
    if (body) body.innerHTML = expenseRows(list);
  });
  const csv = document.getElementById('csv-btn');
  if (csv) csv.addEventListener('click', () => {
    const lines = ['date,category,label,amount_idr'];
    allExpenses().forEach((e) => {
      const c = CATEGORIES.find((x) => x.id === e.cat);
      lines.push([e.date, c ? c.label : e.cat, '"' + e.label.replace(/"/g, '""') + '"', e.amount].join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'rumahanggaran-december-2026.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  });
}

function calcSplit() {
  const income = Number(document.getElementById('split-income').value) || 0;
  const out = document.getElementById('split-out');
  if (out) out.innerHTML = `<p><strong>Needs (50%):</strong> ${money(income * 0.5)}</p>
    <p><strong>Wants (30%):</strong> ${money(income * 0.3)}</p>
    <p><strong>Savings (20%):</strong> ${money(income * 0.2)}</p>
    <p class="hint">This family: needs ${money(6850000)} (55%) · wants ${money(3150000)} (25%) · savings ${money(2500000)} (20%).</p>`;
}

function calcEmergency() {
  const monthly = Number(document.getElementById('ef-monthly').value) || 0;
  const months = Number(document.getElementById('ef-months').value) || 0;
  const saved = Number(document.getElementById('ef-saved').value) || 0;
  const target = monthly * months;
  const gap = Math.max(0, target - saved);
  const out = document.getElementById('ef-out');
  if (out) out.innerHTML = `<p><strong>Target:</strong> ${money(target)} (${months} months × ${money(monthly)})</p>
    <p><strong>Still to save:</strong> ${money(gap)}</p>
    <p class="hint">${gap === 0 ? 'Fund complete — well done.' : `At Rp 1,200,000 a month, about ${Math.ceil(gap / 1200000)} more month${Math.ceil(gap / 1200000) === 1 ? '' : 's'}.`}</p>`;
}

function calcDebt() {
  const d1 = { bal: Number(document.getElementById('debt1-bal').value) || 0, rate: Number(document.getElementById('debt1-rate').value) || 0 };
  const d2 = { bal: Number(document.getElementById('debt2-bal').value) || 0, rate: Number(document.getElementById('debt2-rate').value) || 0 };
  const extra = Number(document.getElementById('debt-extra').value) || 0;
  const monthsToClear = (bal, rate, pay) => {
    const r = rate / 100 / 12;
    if (pay <= bal * r) return Infinity;
    return Math.ceil(Math.log(pay / (pay - bal * r)) / Math.log(1 + r));
  };
  const totalInterest = (bal, rate, pay) => {
    const m = monthsToClear(bal, rate, pay);
    if (!isFinite(m)) return Infinity;
    return Math.max(0, m * pay - bal);
  };
  const avalancheFirst = d1.rate >= d2.rate ? d1 : d2;
  const snowballFirst = d1.bal <= d2.bal ? d1 : d2;
  const out = document.getElementById('debt-out');
  if (!out) return;
  if (extra <= 0) { out.innerHTML = '<p>Enter an extra monthly payment to see the payoff plan.</p>'; return; }
  const avMonths = monthsToClear(avalancheFirst.bal, avalancheFirst.rate, extra);
  const avInterest = totalInterest(avalancheFirst.bal, avalancheFirst.rate, extra);
  const snMonths = monthsToClear(snowballFirst.bal, snowballFirst.rate, extra);
  const snInterest = totalInterest(snowballFirst.bal, snowballFirst.rate, extra);
  out.innerHTML = `<p><strong>Avalanche</strong> (highest rate first, ${money(avalancheFirst.bal)} at ${avalancheFirst.rate}%): ` +
    `${isFinite(avMonths) ? `${avMonths} months, about ${money(avInterest)} interest` : 'payment too small — it never clears'}.</p>` +
    `<p><strong>Snowball</strong> (smallest balance first, ${money(snowballFirst.bal)} at ${snowballFirst.rate}%): ` +
    `${isFinite(snMonths) ? `${snMonths} months, about ${money(snInterest)} interest` : 'payment too small — it never clears'}.</p>` +
    `<p class="hint">Same extra payment, same debts — the order alone changes the interest paid. Pay the minimum on both, throw every extra rupiah at the one you picked.</p>`;
}

function drawTools() {
  ['split-income'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', calcSplit);
  });
  ['ef-monthly', 'ef-months', 'ef-saved'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', calcEmergency);
  });
  ['debt1-bal', 'debt1-rate', 'debt2-bal', 'debt2-rate', 'debt-extra'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', calcDebt);
  });
  calcSplit();
  calcEmergency();
  calcDebt();
}

const ROUTES = [
  { match: /^#\/$/, view: dashboard, after: drawDashboard, title: 'RumahAnggaran — Household Budget' },
  { match: /^#\/budget$/, view: budget, after: drawBudget, title: 'Monthly budget | RumahAnggaran' },
  { match: /^#\/expenses$/, view: expenses, after: drawExpenses, title: 'Expenses | RumahAnggaran' },
  { match: /^#\/savings$/, view: savings, after: null, title: 'Savings goals | RumahAnggaran' },
  { match: /^#\/tools$/, view: tools, after: drawTools, title: 'Budget calculators | RumahAnggaran' },
  { match: /^#\/guides$/, view: guides, after: null, title: 'Guides | RumahAnggaran' },
];

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const route = ROUTES.find((r) => r.match.test(hash));
  document.title = route ? route.title : 'Not found | RumahAnggaran';
  nav.querySelectorAll('a').forEach((a) => {
    const href = a.getAttribute('href');
    a.setAttribute('aria-current', href === hash ? 'page' : 'false');
  });
  app.innerHTML = route ? route.view() : missing();
  if (route && route.after) route.after();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
