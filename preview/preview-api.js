/**
 * Browser-only stand-in for the Good Maps server, used by the static preview build
 * (npm run build:preview). It answers the app's /api/* calls with the same demo logic
 * the server runs: suggestions, sensory route planning, translations and the room scan
 * (pixel analysis only). Nothing leaves the browser.
 *
 * Input validation (Zod) is left to the real server: here every request comes from the
 * app's own code, and keeping Zod out keeps the preview bundle to this project's code.
 */
import { OPTION_LABELS, pickLang } from '../server/i18n.js';
import { getMockSuggestions } from '../server/services/mockSuggestions.js';
import { planSensoryRoute } from '../server/services/sensoryRoute.js';
import { computeStats, ScanError } from '../server/services/scan/imageStats.js';
import { buildReport, triggersFromSensory } from '../server/services/scan/report.js';
import { scanErrorText } from '../server/services/scan/text.js';

const MAX_SIDE = 480; // same analysis resolution as the server
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** Decodes a photo in the browser into the RGB buffer computeStats() expects. */
async function decode(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new ScanError(415, 'notImage');
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#ffffff'; // flatten transparency on white, like the server
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  const rgba = ctx.getImageData(0, 0, w, h).data;
  const data = new Uint8Array(w * h * 3);
  for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
    data[j] = rgba[i];
    data[j + 1] = rgba[i + 1];
    data[j + 2] = rgba[i + 2];
  }
  return { data, w, h };
}

async function scan(form) {
  const lang = pickLang(form.get('lang'));
  const fail = (status, code, ...args) => json({ error: scanErrorText(lang, code, ...args) }, status);
  const file = form.get('image');
  if (!(file instanceof Blob) || !file.size) return fail(400, 'noImage');
  if (!file.type.startsWith('image/')) return fail(415, 'notImage');
  if (file.size > 12 * 1024 * 1024) return fail(413, 'tooLarge', 12);
  let sensory;
  try {
    sensory = JSON.parse(form.get('sensory') ?? '[]');
  } catch {
    return fail(400, 'badField');
  }
  const sensitivity = ['low', 'medium', 'high'].includes(form.get('sensitivity')) ? form.get('sensitivity') : 'medium';
  if (!Array.isArray(sensory)) return fail(400, 'badField');
  try {
    const stats = computeStats(await decode(file));
    return json(
      buildReport(stats, null, {
        triggers: triggersFromSensory(sensory),
        sensitivity,
        lang,
        warnings: [{ key: 'warn.visionOff' }],
      }),
    );
  } catch (error) {
    if (error instanceof ScanError) return fail(error.status, error.code, ...error.args);
    return fail(500, 'failed');
  }
}

async function handle(url, init = {}) {
  const path = url.pathname.replace(/^.*\/api\//, '/');
  const method = (init.method ?? 'GET').toUpperCase();
  const body = () => {
    try {
      return JSON.parse(init.body ?? '{}');
    } catch {
      return null;
    }
  };
  // Tiny delay so loading states are visible, as with a real server.
  await new Promise((r) => setTimeout(r, 250));

  if (method === 'GET' && path === '/health') return json({ status: 'ok', mode: 'demo' });
  if (method === 'GET' && path === '/options') return json(OPTION_LABELS[pickLang(url.searchParams.get('lang'))]);
  if (method === 'POST' && path === '/suggestions') {
    const data = body();
    if (!data) return json({ error: 'JSON invalide.' }, 400);
    return json({ mode: 'demo', ...getMockSuggestions(data) });
  }
  if (method === 'POST' && path === '/route') {
    const data = body();
    if (!data?.stops?.length) return json({ error: 'JSON invalide.' }, 400);
    return json(planSensoryRoute({ ...data, stops: data.stops.slice(0, 8) }));
  }
  if (method === 'POST' && path === '/scan') return scan(init.body);
  return json({ error: 'Route inconnue.' }, 404);
}

const realFetch = window.fetch.bind(window);
window.fetch = (input, init) => {
  const url = new URL(typeof input === 'string' ? input : input.url, window.location.href);
  return url.pathname.includes('/api/') ? handle(url, init) : realFetch(input, init);
};

/* Preview extra: the sample café photo from Sensory-Safe, for trying the scan without a camera. */
const SAMPLE = { fr: 'Essayer avec une photo d’exemple', en: 'Try with a sample photo', ga: 'Bain triail as le grianghraf samplach' };
function addSampleButton() {
  const pick = document.querySelector('.scan__pick');
  const input = document.getElementById('scan-file');
  if (!pick || !input) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn--ghost btn--block';
  button.style.marginTop = '8px';
  const label = () => {
    button.textContent = SAMPLE[document.documentElement.lang] ?? SAMPLE.en;
  };
  label();
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  button.addEventListener('click', async () => {
    const blob = await (await realFetch('sample/cafe-room.png')).blob();
    const transfer = new DataTransfer();
    transfer.items.add(new File([blob], 'cafe-room.png', { type: 'image/png' }));
    input.files = transfer.files;
    input.dispatchEvent(new Event('change'));
  });
  pick.after(button);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addSampleButton);
else addSampleButton();
