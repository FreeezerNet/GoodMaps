import { api } from './api.js';
import { storage } from './storage.js';
import { createMap } from './map.js';
import { buildForm, fillForm, readForm } from './form.js';

const SPLASH_MS = 1600;
const $ = (id) => document.getElementById(id);

const els = {
  splash: $('splash'),
  main: $('main'),
  prefsDialog: $('prefs-dialog'),
  prefsForm: $('prefs-form'),
  formError: $('form-error'),
  infoDialog: $('info-dialog'),
  infoMode: $('info-mode'),
  btnPrefs: $('btn-prefs'),
  btnInfo: $('btn-info'),
  btnReset: $('btn-reset'),
  btnSuggest: $('btn-suggest'),
  status: $('status'),
  card: $('card'),
  cardTitle: $('card-title'),
  cardDesc: $('card-desc'),
  cardTags: $('card-tags'),
  cardHours: $('card-hours'),
  cardAddress: $('card-address'),
  cardBook: $('card-book'),
  cardCall: $('card-call'),
  cardCounter: $('card-counter'),
  btnPrev: $('btn-prev'),
  btnNext: $('btn-next'),
};

const state = {
  activities: [],
  index: 0,
  loading: false,
};

const map = createMap('map', { onSelect: selectActivity });

/* ---------------- UI helpers ---------------- */

function setStatus(message, isError = false) {
  els.status.textContent = message;
  els.status.classList.toggle('is-error', isError);
}

function setLoading(loading) {
  state.loading = loading;
  els.btnSuggest.disabled = loading;
  if (loading) {
    const spinner = document.createElement('span');
    spinner.className = 'spinner';
    spinner.setAttribute('aria-hidden', 'true');
    els.btnSuggest.replaceChildren(spinner, ' Recherche en cours…');
  } else {
    els.btnSuggest.textContent = state.activities.length ? 'Nouvelles suggestions' : 'Obtenir des suggestions';
  }
}

function setLink(anchor, href) {
  if (href) {
    anchor.href = href;
    anchor.removeAttribute('aria-disabled');
    anchor.removeAttribute('tabindex');
  } else {
    anchor.removeAttribute('href');
    anchor.setAttribute('aria-disabled', 'true');
    anchor.setAttribute('tabindex', '-1');
  }
}

/* ---------------- Suggestion card ---------------- */

function selectActivity(index) {
  const activity = state.activities[index];
  if (!activity) return;
  state.index = index;

  // textContent everywhere: AI output is never injected as HTML.
  els.cardTitle.textContent = activity.name;
  els.cardDesc.textContent = activity.description;
  els.cardTags.replaceChildren(
    ...activity.accessibilityFeatures.slice(0, 4).map((feature) => {
      const li = document.createElement('li');
      li.textContent = feature;
      return li;
    }),
  );
  els.cardHours.textContent = activity.openingHours ? `Horaires : ${activity.openingHours}` : '';
  els.cardAddress.textContent = activity.address;
  setLink(els.cardBook, activity.bookingUrl);
  setLink(els.cardCall, activity.phone ? `tel:${activity.phone}` : '');

  els.cardCounter.textContent = `${index + 1} / ${state.activities.length}`;
  els.btnPrev.disabled = index === 0;
  els.btnNext.disabled = index === state.activities.length - 1;
  els.card.hidden = false;

  map.select(index);
}

/* ---------------- Geolocation ---------------- */

function getPosition() {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300_000 },
    );
  });
}

/* ---------------- Fetching suggestions ---------------- */

async function fetchSuggestions() {
  const saved = storage.getPrefs();
  if (!saved) {
    openPrefs();
    return;
  }
  if (state.loading) return;

  setLoading(true);
  setStatus('L’IA prépare des activités adaptées pour vous…');

  try {
    const { useLocation, ...prefs } = saved;
    if (useLocation) {
      const position = await getPosition();
      if (position) {
        prefs.position = position;
        map.showMe(position);
      }
    }
    const seen = storage.getSeen();
    if (seen.length) prefs.exclude = seen;

    const result = await api.suggestions(prefs);
    if (!result.activities.length) {
      setStatus('Aucune activité trouvée. Essayez d’élargir vos critères.', true);
      return;
    }

    state.activities = result.activities;
    storage.addSeen(result.activities.map((a) => a.name));
    map.showActivities(result.activities);
    selectActivity(0);
    setStatus(
      result.mode === 'demo'
        ? `Mode démo : exemples à ${result.city} (ajoutez une clé API pour des suggestions IA).`
        : '',
    );
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    setLoading(false);
  }
}

/* ---------------- Dialogs ---------------- */

function openPrefs() {
  els.formError.textContent = '';
  fillForm(els.prefsForm, storage.getPrefs() ?? {});
  els.prefsDialog.showModal();
}

function wireDialogs() {
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.querySelectorAll('[data-close]').forEach((btn) => btn.addEventListener('click', () => dialog.close()));
    // Click on the backdrop closes the dialog.
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  els.prefsForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const { prefs, error } = readForm(els.prefsForm);
    if (error) {
      els.formError.textContent = error;
      return;
    }
    const previous = JSON.stringify(storage.getPrefs());
    storage.setPrefs(prefs);
    // New criteria: forget the places excluded under the old ones.
    if (previous !== JSON.stringify(prefs)) storage.clearSeen();
    els.prefsDialog.close();
    fetchSuggestions();
  });

  els.btnPrefs.addEventListener('click', openPrefs);
  els.btnInfo.addEventListener('click', () => els.infoDialog.showModal());
  els.btnReset.addEventListener('click', () => {
    storage.clearAll();
    els.infoDialog.close();
    setStatus('Préférences effacées.');
  });
}

/* ---------------- Boot ---------------- */

async function init() {
  wireDialogs();
  els.btnSuggest.addEventListener('click', fetchSuggestions);
  els.btnPrev.addEventListener('click', () => selectActivity(state.index - 1));
  els.btnNext.addEventListener('click', () => selectActivity(state.index + 1));

  const splashDone = new Promise((resolve) => setTimeout(resolve, SPLASH_MS));

  try {
    const [options, health] = await Promise.all([api.options(), api.health()]);
    buildForm(els.prefsForm, options);
    els.infoMode.textContent =
      health.mode === 'ai' ? 'Suggestions générées par Claude (Anthropic).' : 'Mode démo : données d’exemple hors-ligne.';
  } catch (error) {
    setStatus(error.message, true);
  }

  await splashDone;
  els.main.hidden = false;
  map.refresh();
  els.splash.classList.add('is-leaving');
  setTimeout(() => els.splash.remove(), 700); // after the fade-out transition

  if (!storage.getPrefs()) openPrefs();
}

init();
