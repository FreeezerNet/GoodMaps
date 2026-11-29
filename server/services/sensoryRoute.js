/**
 * Sensory route planner.
 *
 * Turns a set of suggested places into a calm, predictable itinerary for people
 * with sensory sensitivities (autism, ADHD, sensory processing differences,
 * migraine, PTSD…). Deterministic and offline: no AI call, no third-party API.
 *
 * Model
 * - Each place has a sensory profile (noise, crowd, light, smell: faible / modere / eleve).
 * - Its *load* (0–10) weights the dimensions the user is sensitive to more heavily.
 * - The user starts with 100 % *sensory energy*. Visits drain it according to load and
 *   time spent; walking drains a little; a quiet break restores some.
 * - The planner picks the stop order that minimises walking while avoiding two intense
 *   places in a row and ending on a calm one, inserts breaks before energy runs low,
 *   and drops the most draining stops if the plan does not fit the time available.
 */

export const LEVEL_VALUE = Object.freeze({ faible: 0, modere: 1, eleve: 2 });

/** Which user sensitivity amplifies which sensory dimension. */
const SENSITIVITY_DIMENSION = Object.freeze({ bruit: 'noise', foule: 'crowd', lumiere: 'light', odeurs: 'smell' });
const DIMENSIONS = ['noise', 'crowd', 'light', 'smell'];
const BASE_WEIGHT = 1;
const SENSITIVE_WEIGHT = 3;

/** Typical visit length (minutes) per category. */
export const VISIT_MINUTES = Object.freeze({
  culture: 90,
  patrimoine: 75,
  spectacles: 120,
  nature: 45,
  detente: 45,
  gastronomie: 75,
  shopping: 60,
  sport: 90,
});

/** Time budget (minutes) per "Temps disponible" choice. */
export const DURATION_MINUTES = Object.freeze({ '1h': 90, demi_journee: 240, journee: 480 });

/** Walking/rolling speed (km/h): the slowest selected need wins. */
const SPEED_KMH = Object.freeze({
  default: 4.5,
  mobilite_reduite: 3,
  fauteuil: 3.5,
  malvoyant: 3.5,
  poussette: 4,
});
/** Straight-line distance × this ≈ real street distance in a dense city. */
const DETOUR_FACTOR = 1.3;

const ENERGY_START = 100;
const ENERGY_FLOOR = 25; // insert a break before going below this
const ENERGY_WARNING = 15; // warn if the day ends below this
const BREAK_MINUTES = 20;
const BREAK_RECOVERY = 25;
const WALK_DRAIN_PER_HOUR = 6;
/** Drain per hour of visit = BASE + PER_LOAD × load. */
const VISIT_DRAIN_BASE = 2;
const VISIT_DRAIN_PER_LOAD = 3.5;

const INTENSE_LOAD = 6;
/**
 * Cost (in walking-minute equivalents) of two intense places in a row. High on purpose:
 * a calm buffer between intense places is worth a sizeable detour, more so for
 * users who reported sensitivities.
 */
const BACK_TO_BACK_PENALTY = 60;
const BACK_TO_BACK_PENALTY_SENSITIVE = 120;
/** Cost per load point of the last stop (finish the day somewhere calm). */
const FINAL_LOAD_PENALTY = 4;
const CALM_LOAD = 3;
const MAX_PERMUTATION_STOPS = 8;

const DEFAULT_START_TIME = '10:00';

/* ---------------------------------------------------------------- helpers */

const round = (n, digits = 0) => Math.round(n * 10 ** digits) / 10 ** digits;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/** Great-circle distance in km. */
export function haversineKm(a, b) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function speedFor(accessibility = []) {
  return Math.min(SPEED_KMH.default, ...accessibility.map((need) => SPEED_KMH[need] ?? SPEED_KMH.default));
}

function legOf(from, to, speedKmh) {
  const km = haversineKm(from, to) * DETOUR_FACTOR;
  return { km, minutes: Math.max(1, Math.round((km / speedKmh) * 60)) };
}

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function toClock(minutes) {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** Every ordering of `items` (Heap's algorithm). Only used for ≤ 8 items. */
function* permutations(items) {
  const a = [...items];
  const c = new Array(a.length).fill(0);
  yield [...a];
  let i = 0;
  while (i < a.length) {
    if (c[i] < i) {
      const j = i % 2 === 0 ? 0 : c[i];
      [a[j], a[i]] = [a[i], a[j]];
      yield [...a];
      c[i] += 1;
      i = 0;
    } else {
      c[i] = 0;
      i += 1;
    }
  }
}

/* ------------------------------------------------------------- scoring */

/**
 * Sensory load of a place for this user, 0 (very calm) to 10 (very intense).
 * Missing data counts as "modere" and is flagged as uncertain.
 */
export function sensoryLoad(profile, sensitivities = []) {
  const amplified = new Set(sensitivities.map((s) => SENSITIVITY_DIMENSION[s]).filter(Boolean));
  let total = 0;
  let max = 0;
  for (const dim of DIMENSIONS) {
    const weight = amplified.has(dim) ? SENSITIVE_WEIGHT : BASE_WEIGHT;
    const value = LEVEL_VALUE[profile?.[dim]] ?? LEVEL_VALUE.modere;
    total += weight * value;
    max += weight * 2;
  }
  return { load: round((total / max) * 10, 1), uncertain: !profile };
}

export function loadLabel(load) {
  if (load >= INTENSE_LOAD) return 'intense';
  if (load > CALM_LOAD) return 'modéré';
  return 'calme';
}

function visitDrain(load, minutes) {
  return (VISIT_DRAIN_BASE + VISIT_DRAIN_PER_LOAD * load) * (minutes / 60);
}

/** Order cost: walking minutes + penalties for back-to-back intensity and an intense ending. */
function orderCost(order, legs, backToBackPenalty) {
  let cost = 0;
  for (let i = 0; i < order.length; i += 1) {
    cost += legs[i].minutes;
    if (i > 0 && order[i].load >= INTENSE_LOAD && order[i - 1].load >= INTENSE_LOAD) cost += backToBackPenalty;
  }
  cost += FINAL_LOAD_PENALTY * order[order.length - 1].load;
  return cost;
}

/** Best order for the given stops, starting at `origin` (or the first stop if none). */
function bestOrder(stops, origin, speedKmh, sensitive) {
  const penalty = sensitive ? BACK_TO_BACK_PENALTY_SENSITIVE : BACK_TO_BACK_PENALTY;
  let best = null;
  const candidates =
    stops.length <= MAX_PERMUTATION_STOPS ? permutations(stops) : [greedyOrder(stops, origin, speedKmh)];
  for (const order of candidates) {
    const legs = order.map((stop, i) => {
      const from = i === 0 ? origin : order[i - 1];
      return from ? legOf(from, stop, speedKmh) : { km: 0, minutes: 0 };
    });
    const cost = orderCost(order, legs, penalty);
    if (!best || cost < best.cost - 1e-9) best = { order, legs, cost };
  }
  return best;
}

function greedyOrder(stops, origin, speedKmh) {
  const remaining = [...stops];
  const order = [];
  let here = origin ?? remaining[0];
  while (remaining.length) {
    remaining.sort((a, b) => legOf(here, a, speedKmh).km - legOf(here, b, speedKmh).km);
    here = remaining.shift();
    order.push(here);
  }
  return order;
}

/* --------------------------------------------------------------- advice */

function tipsFor(stop, sensitivities, visitMinutes) {
  const s = stop.sensory ?? {};
  const has = (x) => sensitivities.includes(x);
  const tips = [];
  if (s.noise === 'eleve') {
    tips.push(has('bruit') ? 'Lieu bruyant : prévoyez un casque anti-bruit ou des bouchons.' : 'Lieu souvent bruyant.');
  }
  if (s.crowd === 'eleve') {
    tips.push(
      s.calmHours
        ? `Forte affluence : moment le plus calme conseillé — ${s.calmHours}.`
        : 'Forte affluence : évitez si possible les week-ends et le milieu d’après-midi.',
    );
  } else if (s.calmHours && has('foule')) {
    tips.push(`Moment le plus calme : ${s.calmHours}.`);
  }
  if (s.light === 'eleve') {
    tips.push(has('lumiere') ? 'Lumières vives : lunettes teintées ou casquette conseillées.' : 'Éclairage vif.');
  }
  if (s.smell === 'eleve') tips.push('Odeurs fortes possibles (cuisine, parfums).');
  if (s.quietSpace) tips.push(`Espace calme sur place : ${s.quietSpace}.`);
  if (has('imprevus')) {
    tips.push(`Durée prévue : environ ${visitMinutes} min. Repérez l’entrée, la sortie et les toilettes en arrivant.`);
  }
  if (!stop.sensory) tips.push('Ambiance sensorielle non renseignée : renseignez-vous auprès du lieu.');
  return tips;
}

function breakAdvice(previous, next) {
  if (previous?.sensory?.quietSpace) {
    return `Pause au calme avant de repartir : ${previous.sensory.quietSpace}.`;
  }
  if (previous && previous.load <= CALM_LOAD) {
    return `Prolongez la pause à « ${previous.name} », un lieu calme, avant de rejoindre « ${next.name} ».`;
  }
  return `Pause au calme avant « ${next.name} » : un banc, une rue moins passante ou un café tranquille.`;
}

/* ----------------------------------------------------------- simulation */

/** Walks the ordered stops in time, inserting breaks to protect energy. */
function simulate(order, legs, { startTime, sensitivities, origin }) {
  const steps = [];
  let clock = toMinutes(startTime);
  let energy = ENERGY_START;
  let walkingMinutes = 0;
  let distanceKm = 0;
  let breaks = 0;
  const atRisk = [];

  steps.push({
    type: 'start',
    time: toClock(clock),
    lat: (origin ?? order[0]).lat,
    lng: (origin ?? order[0]).lng,
    label: origin ? 'Départ de votre position' : 'Début du parcours',
    energy: Math.round(energy),
  });

  order.forEach((stop, i) => {
    const leg = legs[i];
    const previous = order[i - 1];
    const minutes = VISIT_MINUTES[stop.category] ?? 60;
    const drain = visitDrain(stop.load, minutes);
    const walkDrain = (WALK_DRAIN_PER_HOUR * leg.minutes) / 60;

    // Break first if this leg + visit would push energy below the floor.
    if (energy - walkDrain - drain < ENERGY_FLOOR && (i > 0 || energy < ENERGY_START)) {
      const where = previous ?? origin ?? stop;
      energy = clamp(energy + BREAK_RECOVERY, 0, ENERGY_START);
      steps.push({
        type: 'break',
        time: toClock(clock),
        minutes: BREAK_MINUTES,
        lat: where.lat,
        lng: where.lng,
        advice: breakAdvice(previous, stop),
        energy: Math.round(energy),
      });
      clock += BREAK_MINUTES;
      breaks += 1;
    }

    if (leg.minutes > 0) {
      energy -= walkDrain;
      walkingMinutes += leg.minutes;
      distanceKm += leg.km;
      steps.push({
        type: 'walk',
        time: toClock(clock),
        minutes: leg.minutes,
        distanceKm: round(leg.km, 2),
        to: stop.name,
        energy: Math.round(energy),
      });
      clock += leg.minutes;
    }

    const energyBefore = energy;
    energy -= drain;
    if (energy < ENERGY_FLOOR) atRisk.push(stop.name);
    steps.push({
      type: 'visit',
      index: stop.index,
      name: stop.name,
      lat: stop.lat,
      lng: stop.lng,
      arrive: toClock(clock),
      leave: toClock(clock + minutes),
      minutes,
      load: stop.load,
      level: loadLabel(stop.load),
      uncertain: stop.uncertain,
      energyBefore: Math.round(clamp(energyBefore, 0, 100)),
      energy: Math.round(clamp(energy, 0, 100)),
      tips: tipsFor(stop, sensitivities, minutes),
    });
    clock += minutes;
  });

  const totalMinutes = clock - toMinutes(startTime);
  return { steps, totalMinutes, walkingMinutes, distanceKm, breaks, energyEnd: energy, atRisk };
}

/* ----------------------------------------------------------------- main */

/**
 * Plans a sensory-friendly route.
 * @param {object} request validated against `routeRequestSchema`
 */
export function planSensoryRoute(request) {
  const sensitivities = request.sensory ?? [];
  const speedKmh = speedFor(request.accessibility);
  const startTime = request.startTime ?? DEFAULT_START_TIME;
  const budget = DURATION_MINUTES[request.duration] ?? DURATION_MINUTES.demi_journee;
  const origin = request.start ?? null;

  let stops = request.stops.map((stop, index) => ({ ...stop, index, ...sensoryLoad(stop.sensory, sensitivities) }));
  const skipped = [];

  // Plan, then drop the most draining stop until the day fits the time available.
  let plan;
  for (;;) {
    const { order, legs } = bestOrder(stops, origin, speedKmh, sensitivities.length > 0);
    plan = { order, ...simulate(order, legs, { startTime, sensitivities, origin }) };
    if (plan.totalMinutes <= budget || stops.length === 1) break;
    const drop = [...stops].sort(
      (a, b) =>
        visitDrain(b.load, VISIT_MINUTES[b.category] ?? 60) - visitDrain(a.load, VISIT_MINUTES[a.category] ?? 60) ||
        b.index - a.index,
    )[0];
    skipped.push({ name: drop.name, reason: 'Ne tient pas dans le temps disponible sans fatigue excessive.' });
    stops = stops.filter((s) => s !== drop);
  }

  const visits = plan.steps.filter((s) => s.type === 'visit');
  const peakLoad = Math.max(...visits.map((v) => v.load));
  const warnings = [];
  if (plan.totalMinutes > budget) {
    warnings.push('Cette activité dépasse à elle seule le temps disponible : prévoyez une visite écourtée.');
  }
  for (const name of plan.atRisk) {
    warnings.push(`« ${name} » risque d’être éprouvant : écourtez la visite ou faites une pause dès que besoin.`);
  }
  if (plan.energyEnd < ENERGY_WARNING) {
    warnings.push('Journée chargée : gardez une solution pour rentrer plus tôt (taxi, transport calme).');
  }
  if (visits.some((v) => v.uncertain)) {
    warnings.push('Certaines ambiances sensorielles ne sont pas renseignées.');
  }

  const path = plan.steps.filter((s) => s.type === 'start' || s.type === 'visit').map((s) => [s.lat, s.lng]);

  return {
    summary: {
      stops: visits.length,
      breaks: plan.breaks,
      totalMinutes: plan.totalMinutes,
      walkingMinutes: plan.walkingMinutes,
      distanceKm: round(plan.distanceKm, 1),
      startTime,
      endTime: toClock(toMinutes(startTime) + plan.totalMinutes),
      energyEnd: Math.round(clamp(plan.energyEnd, 0, 100)),
      peakLoad,
      level: loadLabel(peakLoad),
      speedKmh,
    },
    steps: plan.steps,
    path,
    skipped,
    warnings,
    disclaimer:
      'Distances estimées à vol d’oiseau (×1,3) et ambiances sensorielles indicatives : vérifiez auprès des lieux.',
  };
}
