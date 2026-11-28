// format.js — turning numbers and dates into the words the site shows.
// Every figure on every page goes through here, so money always reads the same way: a dollar sign,
// two decimals, and a minus in front of money out.

export function money(amount) {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  const text = abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${sign}$${text}`;
}

// Whole dollars for the big headline figures, where cents would only add noise.
export function moneyRound(amount) {
  const sign = amount < 0 ? '-' : '';
  const text = Math.round(Math.abs(amount)).toLocaleString('en-US');
  return `${sign}$${text}`;
}

// "2026-11-04" -> "Nov 4". Dates are plain ISO strings everywhere in the data, so nothing depends on
// the reader's timezone.
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function prettyDate(iso) {
  const [, month, day] = iso.split('-').map(Number);
  return `${MONTH_NAMES[month - 1]} ${day}`;
}

export function prettyDateLong(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return `${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}

// The month a number of months after November 2026, the month the sample books are kept for:
// monthLabel(7) is "Jun 2027". Goal projections count forward from there.
export function monthLabel(monthsAhead) {
  const names = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const index = 10 + monthsAhead; // November is month 10, counting from 0.
  const year = 2026 + Math.floor(index / 12);
  return `${names[index % 12]} ${year}`;
}

export function percent(part, whole) {
  if (!whole) return 0;
  return (part / whole) * 100;
}

export function percentText(part, whole) {
  return `${Math.round(percent(part, whole))}%`;
}

// Text a reader typed into a form goes back onto the page; keep it text, never markup.
export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
