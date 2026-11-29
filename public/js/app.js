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
  cardSensory: $('card-sensory'),
  routeControls: $('route-controls'),
  routeStart: $('route-start'),
  btnRoute: $('btn-route'),
  btnRouteClose: $('btn-route-close'),
  route: $('route'),
  routeSummary: $('route-summary'),
  routeWarnings: $('route-warnings'),
  routeSteps: $('route-steps'),
  routeDisclaimer: $('route-disclaimer'),
  energyMeter: $('energy-meter'),
  energyFill: $('energy-fill'),
  energyValue: $('energy-value'),
};

const SENSORY_LABELS = { noise: 'Bruit', crowd: 'Affluence', light: 'Lumière', smell: 'Odeurs' };
const LEVEL_TEXT = { faible: 'faible', modere: 'modéré', eleve: 'élevé' };
const LEVEL_DOTS = { faible: 1, modere: 2, eleve: 3 };

const state = {
  activities: [],
  index: 0,
  loading: false,
  position: null,
  planning: false,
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
  renderSensory(activity.sensory);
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

function renderSensory(sensory) {
  if (!sensory) {
    els.cardSensory.replaceChildren();
    return;
  }
  els.cardSensory.replaceChildren(
    ...Object.entries(SENSORY_LABELS).map(([key, text]) => {
      const level = sensory[key] ?? 'modere';
      const row = document.createElement('div');
      row.className = `sensory__item sensory__item--${level}`;
      const dt = document.createElement('dt');
      dt.textContent = text;
      const dd = document.createElement('dd');
      const dots = document.createElement('span');
      dots.className = 'sensory__dots';
      dots.setAttribute('aria-hidden', 'true');
      dots.textContent = '●'.repeat(LEVEL_DOTS[level]) + '○'.repeat(3 - LEVEL_DOTS[level]);
      dd.append(dots, ` ${LEVEL_TEXT[level]}`);
      row.append(dt, dd);
      return row;
    }),
  );
}

/* ---------------- Sensory route ---------------- */

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const km = (n) => `${n.toLocaleString('fr-FR')} km`;

function formatMinutes(total) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h ? `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}` : `${m} min`;
}

function renderRoute(route) {
  const { summary } = route;
  const parts = [
    `${summary.startTime} → ${summary.endTime} (${formatMinutes(summary.totalMinutes)})`,
    `${summary.stops} étape${summary.stops > 1 ? 's' : ''}`,
    `${summary.breaks} pause${summary.breaks > 1 ? 's' : ''}`,
    km(summary.distanceKm),
    `intensité max : ${summary.level}`,
  ];
  els.routeSummary.textContent = parts.join(' · ');

  els.energyMeter.setAttribute('aria-valuenow', String(summary.energyEnd));
  els.energyMeter.setAttribute('aria-valuetext', `${summary.energyEnd} %`);
  els.energyFill.style.width = `${summary.energyEnd}%`;
  els.energyValue.textContent = `${summary.energyEnd} %`;
  els.energyFill.dataset.level = summary.energyEnd < 30 ? 'low' : summary.energyEnd < 60 ? 'mid' : 'high';

  const notes = [...route.warnings, ...route.skipped.map((s) => `Non inclus : ${s.name} — ${s.reason}`)];
  els.routeWarnings.replaceChildren(...notes.map((w) => el('li', '', w)));

  els.routeSteps.replaceChildren(
    ...route.steps.map((step) => {
      const li = el('li', `step step--${step.type}`);
      if (step.type === 'start') {
        li.append(el('span', 'step__time', step.time), el('span', 'step__title', step.label));
      } else if (step.type === 'walk') {
        li.append(
          el('span', 'step__time', step.time),
          el('span', 'step__meta', `${formatMinutes(step.minutes)} de trajet (${km(step.distanceKm)}) vers ${step.to}`),
        );
      } else if (step.type === 'break') {
        li.append(
          el('span', 'step__time', step.time),
          el('span', 'step__title', `Pause au calme · ${step.minutes} min`),
          el('p', 'step__advice', step.advice),
          el('span', 'step__energy', `Énergie après la pause : ${step.energy} %`),
        );
      } else {
        const title = el('button', 'step__title step__link', step.name);
        title.type = 'button';
        title.addEventListener('click', () => selectActivity(step.index));
        const badge = el('span', `badge badge--${step.level}`, step.level);
        const tips = el('ul', 'step__tips');
        tips.append(...step.tips.map((t) => el('li', '', t)));
        li.append(
          el('span', 'step__time', `${step.arrive} – ${step.leave}`),
          title,
          badge,
          tips,
          el('span', 'step__energy', `Énergie : ${step.energyBefore} % → ${step.energy} %`),
        );
      }
      return li;
    }),
  );
  els.routeDisclaimer.textContent = route.disclaimer;
  els.route.hidden = false;
  map.showRoute(route);
  // Scroll the panel only (scrollIntoView would also scroll the clipped app shell and hide the map).
  const panel = els.route.closest('.panel');
  const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  panel.scrollTo({ top: els.route.offsetTop - panel.offsetTop - 8, behavior: calmMotion ? 'auto' : 'smooth' });
}

async function planRoute() {
  const saved = storage.getPrefs();
  if (!saved || !state.activities.length || state.planning) return;
  state.planning = true;
  els.btnRoute.disabled = true;
  setStatus('Préparation d’un parcours calme et prévisible…');
  try {
    const body = {
      stops: state.activities.map(({ name, category, lat, lng, sensory }) => ({
        name: name.slice(0, 120),
        category,
        lat,
        lng,
        ...(sensory && {
          sensory: {
            ...sensory,
            quietSpace: (sensory.quietSpace ?? '').slice(0, 200),
            calmHours: (sensory.calmHours ?? '').slice(0, 120),
          },
        }),
      })),
      accessibility: saved.accessibility,
      sensory: saved.sensory ?? [],
      duration: saved.duration,
    };
    if (els.routeStart.value) body.startTime = els.routeStart.value;
    if (state.position) body.start = state.position;
    renderRoute(await api.route(body));
    setStatus('');
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    state.planning = false;
    els.btnRoute.disabled = false;
  }
}

function closeRoute() {
  els.route.hidden = true;
  map.clearRoute();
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
    state.position = null;
    if (useLocation) {
      const position = await getPosition();
      state.position = position;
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
    closeRoute();
    els.routeControls.hidden = false;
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
  els.btnRoute.addEventListener('click', planRoute);
  els.btnRouteClose.addEventListener('click', closeRoute);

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
