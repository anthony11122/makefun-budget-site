// charts.js — the site's charts, drawn as SVG strings. No library: a donut is a few arc paths, a ring
// is one circle with a dash, and a column chart is rectangles. Keeping them here means every page
// draws the same way, and the figures always come from the same numbers the tables show.

import { moneyRound } from './format.js';

function polar(cx, cy, r, angle) {
  return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
}

function arcPath(cx, cy, r, from, to) {
  const [x1, y1] = polar(cx, cy, r, from);
  const [x2, y2] = polar(cx, cy, r, to);
  const large = to - from > Math.PI ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

// A donut of spending: entries are { label, value, color }. The middle carries the total, so the
// chart reads at a glance next to its legend.
export function donutChart(entries, { size = 190, thickness = 26, centreTop = '', centreBottom = '' } = {}) {
  const total = entries.reduce((sum, e) => sum + e.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - thickness) / 2 - 2;
  let angle = -Math.PI / 2;
  const parts = [];
  if (total > 0) {
    for (const entry of entries) {
      if (entry.value <= 0) continue;
      const sweep = (entry.value / total) * Math.PI * 2;
      const end = angle + sweep;
      // A hair of gap between segments keeps each colour readable.
      parts.push(
        `<path d="${arcPath(cx, cy, r, angle + 0.012, end - 0.012)}" fill="none" stroke="${entry.color}" stroke-width="${thickness}"><title>${entry.label}: ${moneyRound(entry.value)}</title></path>`,
      );
      angle = end;
    }
  } else {
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e5ddcb" stroke-width="${thickness}"/>`);
  }
  return `<svg class="donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category, ${moneyRound(total)} in all">
  ${parts.join('\n  ')}
  <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${centreTop}</text>
  <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-label">${centreBottom}</text>
</svg>`;
}

// One goal's progress as a ring: the filled arc is the share saved.
export function progressRing(fraction, color, { size = 92, thickness = 9 } = {}) {
  const c = Math.max(0, Math.min(1, fraction));
  const r = (size - thickness) / 2 - 2;
  const cx = size / 2;
  const cy = size / 2;
  const arc = c >= 1
    ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${thickness}"/>`
    : `<path d="${arcPath(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + c * Math.PI * 2)}" fill="none" stroke="${color}" stroke-width="${thickness}" stroke-linecap="round"/>`;
  return `<svg class="ring" viewBox="0 0 ${size} ${size}" role="img" aria-label="${Math.round(c * 100)} percent saved">
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#eee5d0" stroke-width="${thickness}"/>
  ${arc}
  <text x="${cx}" y="${cy + 5}" text-anchor="middle" class="ring-text">${Math.round(c * 100)}%</text>
</svg>`;
}

// Spending week by week as columns: entries are { label, value }. The tallest column sets the scale
// and every column is labelled with its week and its total.
export function columnChart(entries, { width = 520, height = 190, color = '#2f6b4f' } = {}) {
  const max = Math.max(...entries.map((e) => e.value), 1);
  const padTop = 26;
  const padBottom = 24;
  const plot = height - padTop - padBottom;
  const step = width / entries.length;
  const barWidth = Math.min(64, step * 0.52);
  const parts = entries.map((entry, i) => {
    const h = Math.max(2, (entry.value / max) * plot);
    const x = i * step + (step - barWidth) / 2;
    const y = padTop + (plot - h);
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barWidth}" height="${h.toFixed(1)}" rx="5" fill="${color}" opacity="${0.55 + 0.45 * (entry.value / max)}"><title>${entry.label}: ${moneyRound(entry.value)}</title></rect>
  <text x="${(i * step + step / 2).toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" class="col-value">${moneyRound(entry.value)}</text>
  <text x="${(i * step + step / 2).toFixed(1)}" y="${height - 6}" text-anchor="middle" class="col-label">${entry.label}</text>`;
  });
  return `<svg class="columns" viewBox="0 0 ${width} ${height}" role="img" aria-label="Spending by week">
  ${parts.join('\n  ')}
</svg>`;
}
