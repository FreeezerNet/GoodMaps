/** Thin wrapper around the Good Maps back-end. */
import { getLang, t } from './i18n.js';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error(t('net.down'));
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.details?.[0]?.message;
    throw new Error(detail ? `${data.error} (${detail})` : data.error ?? t('net.error', response.status));
  }
  return data;
}

export const api = {
  health: () => request('/api/health'),
  options: () => request(`/api/options?lang=${getLang()}`),
  suggestions: (prefs) => request('/api/suggestions', { method: 'POST', body: JSON.stringify({ ...prefs, lang: getLang() }) }),
  route: (body) => request('/api/route', { method: 'POST', body: JSON.stringify({ ...body, lang: getLang() }) }),
};
