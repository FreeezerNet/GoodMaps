// Ported from Sensory-Safe Scanner (https://github.com/AsmaShoukat8/Sensory-safe),
// by Asma Shoukat and Mariam Azeem, used with the authors' permission.
// Changes for Good Maps: summary, fixes and area notes are returned as { key, args }
// for translation; factors are identified by a stable `key`.
//
// Personalisation, Calm Score, calmest-area search, summary and quick fixes.
import { where } from './factors.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const note = (key, ...args) => ({ key, args });

export const TRIGGER_KEYS = ['light', 'glare', 'clutter', 'crowds', 'patterns', 'color'];
export const SENSITIVITIES = { low: 0.8, medium: 1, high: 1.25 };

/** Selected triggers count 3x; the rest 0.6x. With nothing selected, everything counts equally. */
export function weightsFor(triggers) {
  const none = triggers.size === 0;
  const w = (...keys) => (none ? 1 : keys.some((k) => triggers.has(k)) ? 3 : 0.6);
  return { lighting: w('light', 'glare'), clutter: w('clutter'), crowds: w('crowds'), patterns: w('patterns'), color: w('color') };
}

export function calmScore(factors, weights, sensitivity) {
  const sum = factors.reduce((a, f) => a + weights[f.key], 0);
  const avg = factors.reduce((a, f) => a + weights[f.key] * f.score, 0) / sum;
  // One very bad trigger should sink the score even if the rest are fine.
  const peak = Math.max(...factors.map((f) => f.score * (weights[f.key] >= 2 || sum === factors.length ? 1 : 0.4)));
  const load = (0.5 * avg + 0.5 * peak) * SENSITIVITIES[sensitivity];
  const score = Math.round(clamp(100 - load, 0, 100));
  return { score, label: score >= 67 ? 'calm' : score >= 40 ? 'okay' : 'tough' };
}

/** Slide a window over the weighted per-cell load map and pick the quietest one. */
export function findCalmestArea(stats, results, weights) {
  const { cols, rows, cell, w, h, cells } = stats;
  const wSum = results.reduce((a, r) => a + weights[r.factor.key], 0);
  const load = new Float32Array(cells.length);
  for (const r of results) for (let i = 0; i < load.length; i++) load[i] += (weights[r.factor.key] * r.load[i]) / wSum;

  const wc = Math.max(2, Math.round(cols * 0.28));
  const hr = Math.max(2, Math.round(rows * 0.45));
  let best = { avg: Infinity, c: 0, r: 0 };
  for (let r = 0; r + hr <= rows; r++) {
    for (let c = 0; c + wc <= cols; c++) {
      let s = 0;
      for (let rr = r; rr < r + hr; rr++) for (let cc = c; cc < c + wc; cc++) s += load[rr * cols + cc];
      const avg = s / (wc * hr);
      if (avg < best.avg) best = { avg, c, r };
    }
  }
  const globalAvg = load.reduce((a, v) => a + v, 0) / load.length;
  const x0 = best.c * cell;
  const y0 = best.r * cell;
  const spot = {
    x: Math.round((x0 / w) * 100 * 10) / 10,
    y: Math.round((y0 / h) * 100 * 10) / 10,
    w: Math.round((Math.min(w - x0, wc * cell) / w) * 1000) / 10,
    h: Math.round((Math.min(h - y0, hr * cell) / h) * 1000) / 10,
  };
  const pos = where(spot);
  const meaningful = globalAvg > 0.05 && best.avg < globalAvg * 0.8;
  const n = meaningful ? note('area.calmest', pos) : globalAvg <= 0.05 ? note('area.allCalm') : note('area.slight', pos);
  return { spot: { ...spot, note: n }, meaningful, pos };
}

export function buildSummary(factors, weights, label, peopleCount) {
  const ranked = factors
    .map((f) => ({ f, impact: weights[f.key] * f.score }))
    .filter((x) => x.f.score >= 40)
    .sort((a, b) => b.impact - a.impact)
    .slice(0, 2);
  if (!ranked.length) return note(label === 'calm' ? 'summary.calm' : 'summary.mixed');
  return note('summary.busy', ranked.map(({ f }) => f.key), peopleCount);
}

export function buildFixes(factors, weights, area) {
  const fixes = [];
  if (area.meaningful) fixes.push(note('fix.area', area.pos));
  const byImpact = [...factors]
    .filter((f) => f.score >= 40)
    .sort((a, b) => weights[b.key] * b.score - weights[a.key] * a.score);
  for (const f of byImpact) {
    const s = f.spots[0];
    if (f.key === 'lighting') fixes.push(note('fix.light'));
    else if (f.key === 'patterns') fixes.push(s ? note('fix.patternsAt', where(s)) : note('fix.patterns'));
    else if (f.key === 'crowds') fixes.push(note('fix.crowds'));
    else if (f.key === 'clutter') fixes.push(note('fix.clutter'));
    else if (f.key === 'color') fixes.push(s ? note('fix.colorAt', where(s)) : note('fix.color'));
  }
  if (!fixes.length) fixes.push(note('fix.none'));
  return fixes.slice(0, 3);
}
