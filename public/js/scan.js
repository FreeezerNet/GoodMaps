/**
 * Room scan: photo -> calm score, highlighted areas, calmest spot and quick fixes.
 * Analysis ported from Sensory-Safe Scanner (https://github.com/AsmaShoukat8/Sensory-safe),
 * by Asma Shoukat and Mariam Azeem, used with the authors' permission.
 */
import { getLang, t } from './i18n.js';

const $ = (id) => document.getElementById(id);

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

async function postScan(file, { sensory, sensitivity }) {
  const form = new FormData();
  form.append('image', file);
  form.append('lang', getLang());
  form.append('sensory', JSON.stringify(sensory ?? []));
  form.append('sensitivity', sensitivity);
  let response;
  try {
    response = await fetch('/api/scan', { method: 'POST', body: form });
  } catch {
    throw new Error(t('net.down'));
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? t('net.error', response.status));
  return data;
}

/**
 * @param {object} deps
 * @param {() => object|null} deps.getPrefs saved preferences
 * @param {() => string} deps.getMode 'ai' | 'demo'
 * @param {(profile: object) => string|null} deps.onApply applies the scan to the current place, returns its name
 */
export function createScanner({ getPrefs, getMode, onApply }) {
  const els = {
    dialog: $('scan-dialog'),
    place: $('scan-place'),
    file: $('scan-file'),
    privacy: $('scan-privacy'),
    status: $('scan-status'),
    result: $('scan-result'),
    img: $('scan-img'),
    overlay: $('scan-overlay'),
    score: $('scan-score'),
    label: $('scan-label'),
    summary: $('scan-summary'),
    factors: $('scan-factors'),
    calmest: $('scan-calmest'),
    fixes: $('scan-fixes'),
    warnings: $('scan-warnings'),
    apply: $('btn-scan-apply'),
    applied: $('scan-applied'),
    disclaimer: $('scan-disclaimer'),
  };
  let photoUrl = null;
  let last = null;
  let placeName = '';
  let busy = false;

  function setStatus(message, isError = false) {
    els.status.textContent = message;
    els.status.classList.toggle('is-error', isError);
  }

  function box(spot, className, title) {
    const node = el('div', `scan__box ${className}`);
    node.style.left = `${spot.x}%`;
    node.style.top = `${spot.y}%`;
    node.style.width = `${spot.w}%`;
    node.style.height = `${spot.h}%`;
    if (title) node.append(el('span', 'scan__tag', title));
    return node;
  }

  function render(result) {
    last = result;
    els.score.textContent = String(result.calmScore);
    els.label.textContent = result.label;
    els.label.dataset.level = result.level;
    els.summary.textContent = result.summary;

    // Only factors that actually found something are drawn, the calmest area last (on top).
    const boxes = result.factors.flatMap((f) => f.spots.map((s, i) => box(s, `scan__box--${f.key}`, i === 0 ? f.name : '')));
    boxes.push(box(result.calmestArea, 'scan__box--calm', t('scan.calmest')));
    els.overlay.replaceChildren(...boxes);

    els.factors.replaceChildren(
      ...result.factors.map((f) => {
        const li = el('li', `scan__factor scan__factor--${f.key}`);
        const head = el('p', 'scan__factor-head');
        head.append(el('span', '', f.name), el('b', '', String(f.score)));
        const bar = el('div', 'scan__bar');
        bar.setAttribute('role', 'img');
        bar.setAttribute('aria-label', t('scan.score', f.name, f.score));
        const fill = el('i');
        fill.style.width = `${f.score}%`;
        bar.append(fill);
        li.append(head, bar, el('p', 'scan__note', f.note));
        return li;
      }),
    );
    els.calmest.textContent = result.calmestArea.note;
    els.fixes.replaceChildren(...result.quickFixes.map((fix) => el('li', '', fix)));
    els.warnings.replaceChildren(...result.warnings.map((w) => el('li', '', w)));
    els.disclaimer.textContent = result.disclaimer;
    els.applied.textContent = '';
    els.apply.hidden = !placeName;
    els.result.hidden = false;
  }

  async function analyse(file) {
    if (!file || busy) return;
    busy = true;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = URL.createObjectURL(file);
    els.img.src = photoUrl;
    els.result.hidden = true;
    setStatus(t('scan.analyzing'));
    try {
      const prefs = getPrefs() ?? {};
      const sensitivity = (prefs.accessibility ?? []).includes('sensoriel') ? 'high' : 'medium';
      render(await postScan(file, { sensory: prefs.sensory, sensitivity }));
      setStatus('');
    } catch (error) {
      setStatus(error.message, true);
    } finally {
      busy = false;
      els.file.value = ''; // allow choosing the same photo again
    }
  }

  els.file.addEventListener('change', () => analyse(els.file.files?.[0]));
  els.apply.addEventListener('click', () => {
    if (!last) return;
    const name = onApply(last.suggestedProfile);
    if (name) els.applied.textContent = t('scan.applied', name);
  });

  return {
    /** Opens the scanner for a place (name may be empty for a free scan). */
    open(name = '') {
      if (name !== placeName) {
        // A different place: don't offer to apply the previous place's scan to it.
        last = null;
        els.result.hidden = true;
      }
      placeName = name;
      els.place.textContent = name ? t('scan.place', name) : '';
      els.privacy.textContent = t(getMode() === 'ai' ? 'scan.privacyAi' : 'scan.privacyDemo');
      els.apply.hidden = !name || !last;
      setStatus('');
      els.dialog.showModal();
    },
    /** Re-applies texts after a language change (results stay until the next scan). */
    refresh() {
      if (els.dialog.open) els.privacy.textContent = t(getMode() === 'ai' ? 'scan.privacyAi' : 'scan.privacyDemo');
    },
  };
}
