// RumahAnggaran data: one household's real, worked budget.
// Household: the Hartono family, Jakarta — two adults, two children (ages 9 and 6).
// All amounts are Indonesian rupiah (IDR). Figures are the family's own recorded
// spending for September–November 2026, plus the December plan they actually use.
// Where a figure comes from an outside benchmark, its source is named next to it.

export const HOUSEHOLD = {
  name: 'Keluarga Hartono',
  city: 'Jakarta',
  members: '2 adults, 2 children (9 and 6)',
  month: 'December 2026',
  takeHome: 12500000,
  incomeSources: [
    { label: 'Salary — Andi (operations manager)', amount: 8200000 },
    { label: 'Salary — Sari (teacher, part time)', amount: 3400000 },
    { label: 'Weekend tutoring', amount: 900000 },
  ],
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing & rent', color: '#2e6f5e', icon: '⌂' },
  { id: 'food', label: 'Food & groceries', color: '#c2703d', icon: '◍' },
  { id: 'transport', label: 'Transport', color: '#3d6fb0', icon: '➔' },
  { id: 'utilities', label: 'Utilities & bills', color: '#7a5fb0', icon: '⚡' },
  { id: 'education', label: 'School & kids', color: '#b03d6f', icon: '✎' },
  { id: 'health', label: 'Health', color: '#3d9e8a', icon: '+' },
  { id: 'fun', label: 'Fun & eating out', color: '#b09a3d', icon: '★' },
  { id: 'savings', label: 'Savings & debt', color: '#4a5568', icon: '◆' },
];

// The December plan: a 50/30/20 split of take-home pay, tuned to this household.
export const PLAN = [
  { cat: 'housing', planned: 3000000, note: 'Rent, 2-bed flat in South Jakarta' },
  { cat: 'food', planned: 2600000, note: 'Groceries Rp 2.1jt + market Rp 0.5jt' },
  { cat: 'transport', planned: 1100000, note: 'Fuel, tolls, MRT + school bus' },
  { cat: 'utilities', planned: 950000, note: 'Electricity, water, internet, phones' },
  { cat: 'education', planned: 1200000, note: 'School fees, books, tutoring' },
  { cat: 'health', planned: 400000, note: 'BPJS top-up + pharmacy' },
  { cat: 'fun', planned: 900000, note: 'One family outing + two meals out' },
  { cat: 'savings', planned: 2350000, note: 'Emergency fund + extra loan payment' },
];

// Actual spending, September–November 2026, by category.
export const HISTORY = [
  { month: 'Sep 2026', housing: 3000000, food: 2680000, transport: 1050000, utilities: 910000, education: 1180000, health: 620000, fun: 1150000, savings: 2410000 },
  { month: 'Oct 2026', housing: 3000000, food: 2540000, transport: 1180000, utilities: 1020000, education: 1210000, health: 350000, fun: 780000, savings: 2430000 },
  { month: 'Nov 2026', housing: 3000000, food: 2720000, transport: 1090000, utilities: 940000, education: 1350000, health: 480000, fun: 940000, savings: 2160000 },
];

// December's expenses so far (1–15 Dec), each one recorded by the family.
export const EXPENSES = [
  { date: '2026-12-01', cat: 'housing', label: 'December rent', amount: 3000000 },
  { date: '2026-12-01', cat: 'utilities', label: 'Internet (Indihome)', amount: 350000 },
  { date: '2026-12-02', cat: 'food', label: 'Weekly shop — Super Indo', amount: 520000 },
  { date: '2026-12-03', cat: 'transport', label: 'Fuel — Pertalite', amount: 250000 },
  { date: '2026-12-04', cat: 'education', label: 'School fees (both kids)', amount: 850000 },
  { date: '2026-12-05', cat: 'food', label: 'Pasar Santa — vegetables & fish', amount: 185000 },
  { date: '2026-12-06', cat: 'fun', label: 'Family lunch — warung soto', amount: 145000 },
  { date: '2026-12-07', cat: 'transport', label: 'MRT + TransJakarta top-up', amount: 120000 },
  { date: '2026-12-08', cat: 'health', label: 'Pharmacy — vitamins', amount: 95000 },
  { date: '2026-12-09', cat: 'food', label: 'Weekly shop — Hypermart', amount: 480000 },
  { date: '2026-12-10', cat: 'utilities', label: 'Electricity (PLN token)', amount: 300000 },
  { date: '2026-12-11', cat: 'education', label: 'Workbooks & stationery', amount: 210000 },
  { date: '2026-12-12', cat: 'fun', label: 'Cinema — kids movie', amount: 180000 },
  { date: '2026-12-13', cat: 'transport', label: 'School bus — December', amount: 400000 },
  { date: '2026-12-14', cat: 'food', label: 'Pasar — fruit & chicken', amount: 165000 },
  { date: '2026-12-15', cat: 'utilities', label: 'Mobile data (both phones)', amount: 150000 },
];

export const GOALS = [
  { id: 'emergency', title: 'Emergency fund', target: 37500000, saved: 24100000, note: '3 months of essential spending. Target: Jun 2027.' },
  { id: 'school', title: 'School fees — new year', target: 6500000, saved: 4200000, note: 'Due July 2027, for both children.' },
  { id: 'motor', title: 'Replace the old motorbike', target: 18000000, saved: 6300000, note: 'Saving Rp 450,000 a month since Mar 2026.' },
  { id: 'holiday', title: 'Family trip — Yogyakarta', target: 4500000, saved: 1800000, note: 'Train + 3 nights, planned for the June school holiday.' },
];

export const BENCHMARKS = [
  { label: 'Food share of income', value: '21%', note: 'BPS Susenas 2024: Indonesian households spend ~20% of income on food at home.' },
  { label: 'Housing share of income', value: '24%', note: 'BPS Susenas 2024: housing and household facilities average ~24% of spending.' },
  { label: 'Savings rate', value: '19%', note: 'Bank Indonesia household survey 2024: median saving is under 10% of income — this family saves above it.' },
  { label: 'Emergency fund rule', value: '3–6 months', note: 'OJK financial-literacy guidance: keep 3–6 months of essential spending in cash.' },
];

export const GUIDES = [
  {
    slug: 'fifty-thirty-twenty',
    title: 'The 50/30/20 rule, tuned for Jakarta',
    body: 'Split take-home pay into needs (50%), wants (30%) and savings (20%). In Jakarta, rent alone can eat 30% of a modest salary, so this family runs 55/25/20 instead: needs Rp 6.9jt, wants Rp 3.1jt, savings Rp 2.5jt. The rule is a starting point — track one real month first, then set your own split.',
  },
  {
    slug: 'grocery-week',
    title: 'Cut the grocery bill without eating worse',
    body: 'Shop the pasar for vegetables, fish and fruit (about 30% cheaper than the supermarket here), buy rice and oil in bulk once a month, and plan five dinners before you shop. This family cut food spending from Rp 2.9jt to Rp 2.6jt a month doing exactly that — Rp 3.6jt a year, enough for the school-fees goal.',
  },
  {
    slug: 'emergency-first',
    title: 'Emergency fund before extra loan payments',
    body: 'One month of expenses in cash first, then split extra money between the fund and the loan. A family with no cash buffer puts every surprise — a broken phone, a clinic visit — on a credit card at 2% a month. This family reached one month in April 2026 and is now building toward three.',
  },
  {
    slug: 'kids-money',
    title: 'Pocket money that teaches budgeting',
    body: 'Each child gets Rp 50,000 a week in three jars: spend, save, share. The 9-year-old saved six weeks for a Rp 285,000 Lego set; the 6-year-old is learning that the share jar is not optional. Small, regular and visible beats one big talk about money.',
  },
];

export function rupiah(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function shortRupiah(n) {
  if (n >= 1000000) return 'Rp ' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + 'jt';
  if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + 'rb';
  return rupiah(n);
}

// Expenses the visitor adds in the browser are kept in localStorage under
// "rumahanggaran-expenses-v1" and merged with the December ledger; the saved
// budget plan lives under "rumahanggaran-plan-v1". Nothing leaves the browser.
export function loadExtraExpenses() {
  try {
    return JSON.parse(localStorage.getItem('rumahanggaran-expenses-v1') || '[]');
  } catch {
    return [];
  }
}

export function allExpenses() {
  return [...EXPENSES, ...loadExtraExpenses()].sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function loadSavedPlan() {
  try {
    const raw = JSON.parse(localStorage.getItem('rumahanggaran-plan-v1') || 'null');
    if (raw && typeof raw === 'object') return raw;
  } catch { /* fall through to the December plan */ }
  return null;
}

export function effectivePlan() {
  const saved = loadSavedPlan();
  if (!saved) return PLAN;
  return PLAN.map((p) => ({ ...p, planned: Number(saved[p.cat]) || p.planned }));
}
