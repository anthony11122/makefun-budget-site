// store.js — the household's books as the site keeps them, and the arithmetic every page shares.
// The seed in data.js is where a first visit starts; from then on the reader's own edits (a transaction
// added, a planned amount changed, a bill marked paid) are the state, kept in localStorage so they are
// still there tomorrow. If storage is unavailable the site simply keeps the books in memory instead.

import { ACCOUNTS, BILLS, CATEGORIES, GOALS, HOUSEHOLD, INCOME_CATEGORY, TRANSACTIONS } from './data.js';
import { monthLabel } from './format.js';

const STORAGE_KEY = 'hearth-ledger-v1';

function seedState() {
  return {
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    planned: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.planned])),
    billsPaid: Object.fromEntries(BILLS.map((b) => [b.id, b.paid])),
    goalMonthly: Object.fromEntries(GOALS.map((g) => [g.id, g.monthly])),
  };
}

let state = seedState();

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.planned && parsed.billsPaid && parsed.goalMonthly) {
        state = parsed;
      }
    }
  } catch {
    // Storage blocked or unreadable: keep the seed in memory.
  }
  return state;
}

function saveState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Nowhere to keep it: the books live for this visit only.
  }
}

export function getState() {
  return state;
}

export function resetState() {
  state = seedState();
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to remove.
  }
  saveState();
}

// --- Lookups -----------------------------------------------------------------------------

export function categoryById(id) {
  if (id === INCOME_CATEGORY.id) return INCOME_CATEGORY;
  return CATEGORIES.find((c) => c.id === id) ?? INCOME_CATEGORY;
}

export function accountById(id) {
  return ACCOUNTS.find((a) => a.id === id) ?? ACCOUNTS[0];
}

export function billById(id) {
  return BILLS.find((b) => b.id === id);
}

export function goalById(id) {
  return GOALS.find((g) => g.id === id);
}

// --- The month's arithmetic ---------------------------------------------------------------

export function incomeTotal(s = state) {
  return s.transactions.filter((t) => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
}

export function spentTotal(s = state) {
  return s.transactions.filter((t) => t.amount < 0).reduce((sum, t) => sum - t.amount, 0);
}

export function spentByCategory(s = state) {
  const totals = new Map(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of s.transactions) {
    if (t.amount < 0 && totals.has(t.category)) totals.set(t.category, totals.get(t.category) - t.amount);
  }
  return totals;
}

export function plannedTotal(s = state) {
  return CATEGORIES.reduce((sum, c) => sum + (s.planned[c.id] ?? 0), 0);
}

export function groupTotals(s = state) {
  const spent = spentByCategory(s);
  const groups = new Map();
  for (const c of CATEGORIES) {
    const g = groups.get(c.group) ?? { group: c.group, planned: 0, spent: 0 };
    g.planned += s.planned[c.id] ?? 0;
    g.spent += spent.get(c.id) ?? 0;
    groups.set(c.group, g);
  }
  return [...groups.values()];
}

// What is still to go out this month: the bills not yet marked paid.
export function billsStillDue(s = state) {
  return BILLS.filter((b) => !s.billsPaid[b.id]);
}

export function billsTotal() {
  return BILLS.reduce((sum, b) => sum + b.amount, 0);
}

// The next bills to fall due, this month's unpaid ones first and then the first of next month's,
// each with the date it lands: { bill, iso, when } where `when` reads "Nov 28" or "Dec 1".
export function upcomingBills(s = state, count = 5) {
  const todayDay = Number(HOUSEHOLD.today.split('-')[2]);
  const rows = [];
  for (const bill of BILLS) {
    const paid = s.billsPaid[bill.id];
    if (!paid) {
      rows.push({ bill, iso: `2026-11-${String(bill.dueDay).padStart(2, '0')}`, sort: bill.dueDay, due: true });
    } else {
      rows.push({ bill, iso: `2026-12-${String(bill.dueDay).padStart(2, '0')}`, sort: 30 + bill.dueDay, due: false });
    }
  }
  rows.sort((a, b) => a.sort - b.sort);
  return rows.slice(0, count);
}

// --- Goals ---------------------------------------------------------------------------------

export function goalProjection(goal, monthly) {
  const left = goal.target - goal.saved;
  if (left <= 0) return { months: 0, label: 'Fully funded' };
  if (!monthly || monthly <= 0) return { months: null, label: 'No monthly amount set' };
  const months = Math.ceil(left / monthly);
  return { months, label: `${monthLabel(months)} (${months} ${months === 1 ? 'month' : 'months'})` };
}

// --- Edits -----------------------------------------------------------------------------------

let nextId = 1000;

export function addTransaction({ date, text, category, account, amount }) {
  state.transactions.push({ id: `u${nextId++}`, date, text, category, account, amount });
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  saveState();
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState();
}

export function setPlanned(categoryId, amount) {
  state.planned[categoryId] = Math.max(0, amount || 0);
  saveState();
}

export function setBillPaid(billId, paid) {
  state.billsPaid[billId] = paid;
  saveState();
}

export function setGoalMonthly(goalId, amount) {
  state.goalMonthly[goalId] = Math.max(0, amount || 0);
  saveState();
}
