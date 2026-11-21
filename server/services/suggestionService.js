import { useAi } from '../config.js';
import { getAiSuggestions } from './aiSuggestions.js';
import { getMockSuggestions } from './mockSuggestions.js';

/** Keeps only http(s) URLs so a malicious/hallucinated "javascript:" link can never reach the page. */
function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

/** Keeps a dialable phone number: optional leading +, then digits only. */
function safePhone(value) {
  const cleaned = String(value ?? '').replace(/[^\d+]/g, '');
  return /^\+?\d{6,15}$/.test(cleaned) ? cleaned : '';
}

const inRange = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;

export function sanitize(result) {
  const activities = result.activities
    .filter((a) => inRange(a.lat, -90, 90) && inRange(a.lng, -180, 180))
    .map((a) => ({ ...a, bookingUrl: safeUrl(a.bookingUrl), phone: safePhone(a.phone) }));
  return { ...result, activities };
}

/**
 * Entry point used by the route: picks Claude or the demo data, then sanitises the output.
 * @returns {Promise<{mode: 'ai'|'demo', city: string, center: {lat:number,lng:number}, activities: object[]}>}
 */
export async function getSuggestions(prefs) {
  if (useAi()) {
    return { mode: 'ai', ...sanitize(await getAiSuggestions(prefs)) };
  }
  return { mode: 'demo', ...sanitize(getMockSuggestions(prefs)) };
}
