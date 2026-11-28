// views.js — every page of the site as a function of the books. Each view returns the HTML for one
// route; main.js puts it on the page and wires its controls. Nothing here keeps state of its own:
// change the books and re-render, and every page agrees, because every figure is worked out from the
// transactions, the plan and the bills at the moment the page is drawn.

import { ACCOUNTS, BILLS, CATEGORIES, GOALS, HOUSEHOLD, LAST_MONTH } from './data.js';
import { columnChart, donutChart, progressRing } from './charts.js';
import { escapeHtml, money, moneyRound, percent, percentText, prettyDate } from './format.js';
import {
  accountById, billsStillDue, billsTotal, categoryById, getState, goalById, goalProjection,
  groupTotals, incomeTotal, plannedTotal, spentByCategory, spentTotal, upcomingBills,
} from './store.js';

// --- Pieces every page shares ---------------------------------------------------------------

function pageHead(kicker, title, sub) {
  return `<div class="page-head">
    <p class="kicker">${kicker}</p>
    <h1>${title}</h1>
    <p class="page-sub">${sub}</p>
  </div>`;
}

function statCard(label, value, note, tone = '') {
  return `<div class="stat card ${tone}">
    <p class="stat-label">${label}</p>
    <p class="stat-value">${value}</p>
    <p class="stat-note">${note}</p>
  </div>`;
}

function ordinal(day) {
  if (day >= 11 && day <= 13) return `${day}th`;
  return `${day}${{ 1: 'st', 2: 'nd', 3: 'rd' }[day % 10] ?? 'th'}`;
}

function chip(category) {
  return `<span class="chip"><span class="dot" style="background:${category.color}"></span>${category.name}</span>`;
}

// One category's plan against its spending: a bar that fills with what is spent, coloured by the
// category, with the figures and how much room is left written out in words.
function budgetRow(category, spent, planned, { editable = false } = {}) {
  const left = planned - spent;
  const ratio = planned > 0 ? spent / planned : 0;
  const stateWord = planned <= 0
    ? 'No plan set'
    : left < -0.005
      ? `<span class="over">Over by ${money(-left)}</span>`
      : Math.abs(left) <= 0.005
        ? '<span class="close">Fully spent — right on plan</span>'
        : ratio >= 0.9
          ? `<span class="close">${money(left)} left — close</span>`
          : `${money(left)} left`;
  const planCell = editable
    ? `<span class="plan-edit">$<input type="number" min="0" step="10" value="${planned}" data-planned="${category.id}" aria-label="Planned amount for ${category.name}"></span>`
    : money(planned);
  return `<div class="budget-row">
    <div class="budget-row-top">
      ${chip(category)}
      <span class="budget-figures"><strong>${money(spent)}</strong> of ${planCell}</span>
    </div>
    <div class="bar"><span style="width:${Math.min(100, ratio * 100).toFixed(1)}%;background:${category.color}"></span></div>
    <p class="budget-state">${stateWord}</p>
  </div>`;
}

function txRow(t) {
  const category = categoryById(t.category);
  const sign = t.amount < 0 ? 'out' : 'in';
  return `<div class="tx-row">
    <span class="tx-date">${prettyDate(t.date)}</span>
    <span class="tx-main"><span class="tx-text">${escapeHtml(t.text)}</span>
    <span class="tx-meta">${chip(category)} · ${accountById(t.account).name}</span></span>
    <span class="tx-amount ${sign}">${t.amount < 0 ? '−' : '+'}${money(Math.abs(t.amount))}</span>
  </div>`;
}

// --- Dashboard -------------------------------------------------------------------------------

export function dashboardView() {
  const s = getState();
  const income = incomeTotal(s);
  const spent = spentTotal(s);
  const due = billsStillDue(s).reduce((sum, b) => sum + b.amount, 0);
  const left = income - spent - due;
  const byCat = spentByCategory(s);
  const savedAmount = byCat.get('savings') ?? 0;

  const donutEntries = CATEGORIES
    .map((c) => ({ label: c.name, value: byCat.get(c.id) ?? 0, color: c.color }))
    .filter((e) => e.value > 0)
    .sort((a, b) => b.value - a.value);
  const legend = donutEntries
    .map((e) => `<li><span class="dot" style="background:${e.color}"></span>${e.label}<strong>${money(e.value)}</strong></li>`)
    .join('');

  const tightest = CATEGORIES
    .map((c) => ({ c, spent: byCat.get(c.id) ?? 0, planned: s.planned[c.id] ?? 0 }))
    .filter((r) => r.planned > 0)
    .sort((a, b) => b.spent / b.planned - a.spent / a.planned)
    .slice(0, 5)
    .map((r) => budgetRow(r.c, r.spent, r.planned))
    .join('');

  const upcoming = upcomingBills(s, 5)
    .map(({ bill, iso, due: isDue }) => `<div class="bill-mini">
        <span class="bill-mini-date">${prettyDate(iso)}</span>
        <span class="bill-mini-name">${bill.name}${isDue ? ' <em class="due-tag">still to pay</em>' : ''}</span>
        <strong>${money(bill.amount)}</strong>
      </div>`)
    .join('');

  const goalStrip = GOALS.map((g) => {
    const monthly = s.goalMonthly[g.id] ?? g.monthly;
    const projection = goalProjection(g, monthly);
    return `<a class="goal-mini card" href="#/goals">
      ${progressRing(g.saved / g.target, g.color, { size: 74, thickness: 8 })}
      <span class="goal-mini-name">${g.name}</span>
      <span class="goal-mini-fig">${moneyRound(g.saved)} of ${moneyRound(g.target)}</span>
      <span class="goal-mini-date">${projection.label}</span>
    </a>`;
  }).join('');

  const recent = [...s.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6)
    .map(txRow)
    .join('');

  return `${pageHead(HOUSEHOLD.monthName, 'The month at a glance',
    `${HOUSEHOLD.name} — ${HOUSEHOLD.members}. Every figure below is the month's own transactions, bills and plan added up, and every page of this site works from the same books.`)}
  <section class="stat-grid">
    ${statCard('Money in', money(income), 'Two clinic paychecks, one studio invoice, a little interest')}
    ${statCard('Money out', money(spent), `${s.transactions.filter((t) => t.amount < 0).length} payments so far this month`)}
    ${statCard('Left in the plan', money(left), `After everything spent and the ${money(due)} still to go out`, 'good')}
    ${statCard('Put away', money(savedAmount), `${percentText(savedAmount, income)} of income moved to savings on the 15th`)}
  </section>

  <section class="grid-2">
    <div class="card pad">
      <h2>Where the money went</h2>
      <div class="donut-wrap">
        ${donutChart(donutEntries, { centreTop: moneyRound(spent), centreBottom: 'spent so far' })}
        <ul class="legend">${legend}</ul>
      </div>
      <p class="card-link"><a href="#/insights">See November set against October →</a></p>
    </div>
    <div class="card pad">
      <h2>Budgets feeling the squeeze</h2>
      ${tightest}
      <p class="card-link"><a href="#/budget">Open the full budget →</a></p>
    </div>
  </section>

  <section class="grid-2">
    <div class="card pad">
      <h2>Coming out of the account</h2>
      ${upcoming}
      <p class="card-link"><a href="#/bills">All bills and what they cost a year →</a></p>
    </div>
    <div class="card pad">
      <h2>Latest activity</h2>
      ${recent}
      <p class="card-link"><a href="#/transactions">Every transaction, and add your own →</a></p>
    </div>
  </section>

  <section>
    <h2 class="section-title">Saving towards</h2>
    <div class="goal-strip">${goalStrip}</div>
  </section>`;
}

// --- Budget ------------------------------------------------------------------------------------

export function budgetView() {
  const s = getState();
  const income = incomeTotal(s);
  const byCat = spentByCategory(s);
  const planned = plannedTotal(s);
  const groups = groupTotals(s);

  const sections = ['Needs', 'Wants', 'Savings & debt'].map((group) => {
    const rows = CATEGORIES.filter((c) => c.group === group)
      .map((c) => budgetRow(c, byCat.get(c.id) ?? 0, s.planned[c.id] ?? 0, { editable: true }))
      .join('');
    const g = groups.find((x) => x.group === group);
    return `<div class="card pad">
      <h2>${group} <span class="group-total">${money(g.spent)} of ${money(g.planned)}</span></h2>
      ${rows}
    </div>`;
  }).join('');

  const guide = { Needs: 50, Wants: 30, 'Savings & debt': 20 };
  const splitRows = groups.map((g) => {
    const share = percent(g.planned, income);
    return `<div class="split-row">
      <span>${g.group}</span>
      <div class="bar slim"><span style="width:${Math.min(100, share).toFixed(1)}%"></span></div>
      <span class="split-fig">${share.toFixed(0)}% planned · guide ${guide[g.group]}%</span>
    </div>`;
  }).join('');

  return `${pageHead('The plan', 'November’s budget, line by line',
    'The planned amount on each line is yours to change — type a new figure and the totals, the bars and the dashboard all move with it. Spending is the month’s transactions, counted as they happen.')}
  <section class="stat-grid">
    ${statCard('Income this month', money(income), 'What the plan has to cover')}
    ${statCard('Planned in all', money(planned), 'Every line below added up')}
    ${statCard('Not yet planned', money(income - planned), income - planned >= 0 ? 'Room the plan has not claimed — the first call on it is savings' : 'The plan spends more than the month brings in', income - planned >= 0 ? 'good' : 'warn')}
    ${statCard('Spent against the plan', money(spentTotal(s)), `${percentText(spentTotal(s), planned)} of the plan used, with 4 days of the month left`)}
  </section>
  <div class="stack">${sections}</div>
  <section class="card pad">
    <h2>The 50/30/20 guide, against this household</h2>
    <p class="prose">A common rule of thumb gives half of take-home pay to needs, a third to wants, and a fifth to savings and debt. It is a guide, not a law — this household’s rent and childcare make needs run heavy, and the plan answers by keeping wants lean rather than pretending the guide fits.</p>
    ${splitRows}
  </section>`;
}

// --- Transactions ------------------------------------------------------------------------------

export function transactionsView(filters) {
  const s = getState();
  const categoryOptions = [{ id: 'all', name: 'All categories' }, { id: 'income', name: 'Income' }, ...CATEGORIES]
    .map((c) => `<option value="${c.id}" ${filters.category === c.id ? 'selected' : ''}>${c.name}</option>`)
    .join('');
  const accountOptions = [{ id: 'all', name: 'All accounts' }, ...ACCOUNTS]
    .map((a) => `<option value="${a.id}" ${filters.account === a.id ? 'selected' : ''}>${a.name}</option>`)
    .join('');
  const formCategories = [{ id: 'income', name: 'Income' }, ...CATEGORIES]
    .map((c) => `<option value="${c.id}">${c.name}</option>`)
    .join('');
  const formAccounts = ACCOUNTS.map((a) => `<option value="${a.id}">${a.name}</option>`).join('');

  const shown = [...s.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .filter((t) => filters.category === 'all' || t.category === filters.category)
    .filter((t) => filters.account === 'all' || t.account === filters.account)
    .filter((t) => !filters.query || t.text.toLowerCase().includes(filters.query.toLowerCase()));
  const net = shown.reduce((sum, t) => sum + t.amount, 0);
  const rows = shown.length
    ? shown.map((t) => `<div class="tx-row wrap">
        <span class="tx-date">${prettyDate(t.date)}</span>
        <span class="tx-main"><span class="tx-text">${escapeHtml(t.text)}</span>
        <span class="tx-meta">${chip(categoryById(t.category))} · ${accountById(t.account).name}</span></span>
        <span class="tx-amount ${t.amount < 0 ? 'out' : 'in'}">${t.amount < 0 ? '−' : '+'}${money(Math.abs(t.amount))}</span>
        <button class="tx-delete" data-delete="${t.id}" aria-label="Delete ${escapeHtml(t.text)}">Delete</button>
      </div>`).join('')
    : '<p class="empty">Nothing matches. Clear the search or pick a wider filter.</p>';

  return `${pageHead('The record', 'Every transaction in November',
    'Search, filter, add and delete — the budget, the dashboard and the insights all recount themselves from this list, so what you change here is changed everywhere.')}
  <section class="card pad">
    <form id="tx-form" class="tx-form">
      <label>What for<input type="text" name="text" required maxlength="80" placeholder="e.g. Juniper Market"></label>
      <label>Amount $<input type="number" name="amount" required min="0.01" step="0.01" placeholder="0.00"></label>
      <label>Kind<select name="kind"><option value="out">Money out</option><option value="in">Money in</option></select></label>
      <label>Category<select name="category">${formCategories}</select></label>
      <label>Account<select name="account">${formAccounts}</select></label>
      <label>Date<input type="date" name="date" required min="2026-11-01" max="2026-11-30" value="${HOUSEHOLD.today}"></label>
      <button type="submit" class="btn">Add transaction</button>
    </form>
  </section>
  <section class="card pad">
    <div class="tx-tools">
      <input type="search" id="tx-search" placeholder="Search the list…" value="${escapeHtml(filters.query)}" aria-label="Search transactions">
      <select id="tx-category" aria-label="Filter by category">${categoryOptions}</select>
      <select id="tx-account" aria-label="Filter by account">${accountOptions}</select>
      <span class="tx-count">${shown.length} shown · net ${net < 0 ? '−' : '+'}${money(Math.abs(net))}</span>
    </div>
    <div class="tx-list">${rows}</div>
  </section>`;
}

// --- Bills --------------------------------------------------------------------------------------

export function billsView() {
  const s = getState();
  const total = billsTotal();
  const paidAmount = BILLS.filter((b) => s.billsPaid[b.id]).reduce((sum, b) => sum + b.amount, 0);
  const dueList = billsStillDue(s);
  const dueAmount = dueList.reduce((sum, b) => sum + b.amount, 0);

  const rows = [...BILLS]
    .sort((a, b) => a.dueDay - b.dueDay)
    .map((b) => {
      const paid = s.billsPaid[b.id];
      return `<div class="bill-row ${paid ? 'is-paid' : ''}">
        <span class="bill-day">${b.dueDay}<small>${ordinal(b.dueDay).replace(String(b.dueDay), '')}</small></span>
        <span class="bill-main"><span class="bill-name">${b.name}</span>
        <span class="tx-meta">${chip(categoryById(b.category))} · ${b.autopay ? 'Autopay' : 'Paid by hand'}${b.note ? ` · ${b.note}` : ''}</span></span>
        <strong class="bill-amount">${money(b.amount)}</strong>
        <button class="btn small ${paid ? 'ghost' : ''}" data-bill="${b.id}">${paid ? 'Paid ✓ — undo' : 'Mark paid'}</button>
      </div>`;
    })
    .join('');

  return `${pageHead('The standing orders', 'Bills & recurring payments',
    'Everything that leaves the account whether the household thinks about it or not. Mark one paid and the dashboard’s “left in the plan” figure moves with it.')}
  <section class="stat-grid">
    ${statCard('Bills every month', money(total), `${BILLS.length} recurring payments`)}
    ${statCard('Out so far', money(paidAmount), `${BILLS.filter((b) => s.billsPaid[b.id]).length} of ${BILLS.length} settled for November`)}
    ${statCard('Still to go out', money(dueAmount), dueList.length ? dueList.map((b) => `${b.name.split('—')[0].trim()} on the ${ordinal(b.dueDay)}`).join(', ') : 'Nothing left this month', dueList.length ? 'warn' : 'good')}
    ${statCard('A year of bills', money(total * 12), 'The same list, twelve times over')}
  </section>
  <section class="card pad">
    <h2>November, in due order</h2>
    ${rows}
  </section>
  <section class="card pad prose-card">
    <h2>Keeping bills from biting</h2>
    <p class="prose">Two habits run this page. Everything that can be on autopay is on autopay, so a bill is never late because a week got busy — the one exception is the after-school club, which is paid by hand so the amount gets a look each month. And once a quarter the Bennetts read this list top to bottom asking one question of each line: <em>would we notice if this stopped?</em> That is how the magazine subscription went last spring, and how the gym stayed: they would notice, Tom goes twice a week.</p>
  </section>`;
}

// --- Goals ---------------------------------------------------------------------------------------

export function goalsView() {
  const s = getState();
  const cards = GOALS.map((g) => {
    const monthly = s.goalMonthly[g.id] ?? g.monthly;
    const projection = goalProjection(g, monthly);
    return `<div class="card pad goal-card">
      <div class="goal-top">
        ${progressRing(g.saved / g.target, g.color)}
        <div>
          <h2>${g.name}</h2>
          <p class="goal-fig"><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${money(g.target - g.saved)} to go</p>
          <p class="goal-date">At this rate: <strong>${projection.label}</strong></p>
        </div>
      </div>
      <p class="prose">${g.note}</p>
      <label class="goal-edit">Monthly transfer $
        <input type="number" min="0" step="25" value="${monthly}" data-goal="${g.id}" aria-label="Monthly transfer for ${g.name}">
      </label>
      <p class="goal-hint">Try a different amount — the finish date answers at once. The transfers themselves are in the month’s transactions, on the 15th.</p>
    </div>`;
  }).join('');

  return `${pageHead('The point of it', 'Savings goals',
    'Four pots, each with a job. Money moves on the 15th, the day after the second paycheck lands, so saving is a standing arrangement and not what is left over at the end of the month.')}
  <div class="goal-grid">${cards}</div>
  <section class="card pad prose-card">
    <h2>Sinking funds: the bills that are not monthly</h2>
    <p class="prose">Some costs are certain but not monthly — a washing machine at the end of its life, gifts every December, the car’s annual service. Treated as surprises, they land on a credit card. Treated as sinking funds, they get a small line every month and arrive already paid for. The washing machine pot on this page is one: $100 a month is forgettable; $900 in one weekend, with the old machine full of wet laundry, is not.</p>
  </section>`;
}

// --- Insights -------------------------------------------------------------------------------------

function weeklySpending(s) {
  const weeks = [
    { label: 'Nov 1–7', value: 0 },
    { label: 'Nov 8–14', value: 0 },
    { label: 'Nov 15–21', value: 0 },
    { label: 'Nov 22–26', value: 0 },
  ];
  for (const t of s.transactions) {
    if (t.amount >= 0) continue;
    const day = Number(t.date.split('-')[2]);
    const index = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
    weeks[index].value += -t.amount;
  }
  return weeks;
}

export function insightsView() {
  const s = getState();
  const byCat = spentByCategory(s);
  const income = incomeTotal(s);
  const spent = spentTotal(s);
  const due = billsStillDue(s).reduce((sum, b) => sum + b.amount, 0);
  const perDay = (income - spent - due) / 4;

  const compareRows = CATEGORIES.map((c) => {
    const now = byCat.get(c.id) ?? 0;
    const before = LAST_MONTH.spent[c.id] ?? 0;
    const diff = now - before;
    const max = Math.max(now, before, 1);
    const word = c.id === 'savings'
      ? (diff >= 0 ? 'held steady — the habit that matters most' : 'down on last month')
      : diff > 0
        ? `up ${money(diff)} on October`
        : diff < 0
          ? `down ${money(-diff)} on October`
          : 'the same as October';
    return `<div class="compare-row">
      <span class="compare-name">${chip(c)}</span>
      <span class="compare-bars">
        <span class="compare-line"><em>Oct</em><span class="bar slim"><span style="width:${(before / max) * 100}%;background:#cbbfa5"></span></span><b>${money(before)}</b></span>
        <span class="compare-line"><em>Nov</em><span class="bar slim"><span style="width:${(now / max) * 100}%;background:${c.color}"></span></span><b>${money(now)}</b></span>
      </span>
      <span class="compare-word">${word}</span>
    </div>`;
  }).join('');

  return `${pageHead('Looking back', 'Insights: November against October',
    'The same books, read for what they say. Last month is closed; this month still has four days to run, so the comparison flatters November a little — the notes below say where.')}
  <section class="grid-2">
    <div class="card pad">
      <h2>Spending by week</h2>
      ${columnChart(weeklySpending(s))}
      <p class="prose">Week one is always the mountain: rent, the health premium and childcare all land by the 4th. The shape to watch is weeks two and three — that is the household’s ordinary life, and it is steady.</p>
    </div>
    <div class="card pad">
      <h2>What stands out</h2>
      <ul class="notices">
        <li><strong>Groceries are the swing line.</strong> ${money(byCat.get('groceries'))} so far against October’s ${money(LAST_MONTH.spent.groceries)} full month — one more big shop before the 30th would put November level, two would put it over.</li>
        <li><strong>Dining out is behaving.</strong> ${money(byCat.get('dining'))} against a ${money(s.planned.dining)} plan and October’s ${money(LAST_MONTH.spent.dining)}. The Friday pizza is in the plan, not against it.</li>
        <li><strong>${money(perDay)} a day is the safe pace</strong> for the rest of November: what is left after spending and the student loan, spread over the four days that remain.</li>
        <li><strong>The savings rate is ${percentText(byCat.get('savings'), income)}</strong> — ${money(byCat.get('savings'))} moved on the 15th, before any of it could be spent. October’s was ${percentText(LAST_MONTH.spent.savings, LAST_MONTH.income)}.</li>
      </ul>
    </div>
  </section>
  <section class="card pad">
    <h2>Category by category</h2>
    ${compareRows}
  </section>
  <section class="grid-2">
    <div class="card pad prose-card">
      <h2>Pay yourselves first</h2>
      <p class="prose">The transfers on the goals page leave on the 15th, the day after Maya’s second paycheck — not on the 30th from whatever survives. Money that waits to be saved is money that gets spent; every household that saves reliably has arranged for the decision to be made once, by a standing order, instead of thirty times a month by willpower. Start with an amount small enough to be boring: this household began at $150 a month, and raised it a little each time pay went up.</p>
    </div>
    <div class="card pad prose-card">
      <h2>The 24-hour rule for wants</h2>
      <p class="prose">Anything unplanned over $40 waits a day in a list before it is bought. Most of the list quietly deletes itself; what survives the wait is bought without the argument afterwards. The winter coats on November 11th sat in the list for two days and were bought anyway — the rule is not there to stop spending, it is there to make it a decision. Wants have a budget line of their own on purpose: a plan with no room for a Friday pizza is a plan that gets abandoned by February.</p>
    </div>
  </section>`;
}
