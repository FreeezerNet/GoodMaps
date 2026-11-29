/** Thin wrapper around the Good Maps back-end. */

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Connexion au serveur impossible. Vérifiez votre réseau.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.details?.[0]?.message;
    throw new Error(detail ? `${data.error} (${detail})` : data.error ?? `Erreur ${response.status}`);
  }
  return data;
}

export const api = {
  health: () => request('/api/health'),
  options: () => request('/api/options'),
  suggestions: (prefs) => request('/api/suggestions', { method: 'POST', body: JSON.stringify(prefs) }),
  route: (body) => request('/api/route', { method: 'POST', body: JSON.stringify(body) }),
};
