// main.js — the router and the wiring. The pages themselves are in views.js; this file decides which
// one is on screen, keeps the address bar's hash in step with the nav, and answers every control the
// pages contain: the transaction form and its filters, the budget's planned amounts, the bills' paid
// buttons and the goals' monthly transfers. Each answer changes the books in store.js and re-renders,
// so the page a reader is looking at is never out of date with the one they just left.

import { loadState, addTransaction, deleteTransaction, resetState, setBillPaid, setGoalMonthly, setPlanned } from './store.js';
import { billsView, budgetView, dashboardView, goalsView, insightsView, transactionsView } from './views.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('.nav a')];

// The transaction page's filters live here, so they survive a re-render after an add or a delete.
const txFilters = { query: '', category: 'all', account: 'all' };

const ROUTES = [
  { hash: '#/', name: 'Overview', view: () => dashboardView() },
  { hash: '#/budget', name: 'Budget', view: () => budgetView() },
  { hash: '#/transactions', name: 'Transactions', view: () => transactionsView(txFilters) },
  { hash: '#/bills', name: 'Bills', view: () => billsView() },
  { hash: '#/goals', name: 'Goals', view: () => goalsView() },
  { hash: '#/insights', name: 'Insights', view: () => insightsView() },
];

function currentRoute() {
  const hash = location.hash.split('?')[0];
  return ROUTES.find((r) => r.hash === hash) ?? ROUTES[0];
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  document.title = `${route.name} · Hearth & Ledger`;
  for (const link of navLinks) {
    link.classList.toggle('active', link.getAttribute('href') === route.hash);
  }
  app.innerHTML = route.view();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// One listener for every control on every page, matched by what the control declares itself to be.
document.addEventListener('click', (event) => {
  const billButton = event.target.closest('[data-bill]');
  if (billButton) {
    const id = billButton.getAttribute('data-bill');
    const isPaid = billButton.textContent.includes('Paid ✓');
    setBillPaid(id, !isPaid);
    render();
    return;
  }
  const deleteButton = event.target.closest('[data-delete]');
  if (deleteButton) {
    deleteTransaction(deleteButton.getAttribute('data-delete'));
    render();
    return;
  }
  if (event.target.closest('[data-reset]')) {
    resetState();
    render();
  }
});

document.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'tx-search') {
    txFilters.query = el.value;
    // Re-rendering would steal the caret from the search box; refresh only the list beneath it by
    // re-rendering and putting focus back where it was.
    render();
    const again = document.getElementById('tx-search');
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
    return;
  }
  if (el.matches('[data-planned]')) {
    setPlanned(el.getAttribute('data-planned'), Number(el.value));
    render();
    const again = document.querySelector(`[data-planned="${el.getAttribute('data-planned')}"]`);
    if (again) {
      again.focus();
      again.select();
    }
    return;
  }
  if (el.matches('[data-goal]')) {
    setGoalMonthly(el.getAttribute('data-goal'), Number(el.value));
    render();
    const again = document.querySelector(`[data-goal="${el.getAttribute('data-goal')}"]`);
    if (again) {
      again.focus();
      again.select();
    }
  }
});

document.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'tx-category') {
    txFilters.category = el.value;
    render();
  }
  if (el.id === 'tx-account') {
    txFilters.account = el.value;
    render();
  }
});

document.addEventListener('submit', (event) => {
  if (event.target.id !== 'tx-form') return;
  event.preventDefault();
  const form = new FormData(event.target);
  const amount = Number(form.get('amount'));
  if (!form.get('text') || !(amount > 0)) return;
  addTransaction({
    date: String(form.get('date')),
    text: String(form.get('text')).trim(),
    category: String(form.get('category')),
    account: String(form.get('account')),
    amount: form.get('kind') === 'in' ? amount : -amount,
  });
  render();
});

window.addEventListener('hashchange', render);

loadState();
render();
