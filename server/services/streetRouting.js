/**
 * Real street routes for the sensory planner, from openrouteservice (https://openrouteservice.org,
 * HeiGIT, OpenStreetMap data). Works with the hosted API (ORS_API_KEY) or a self-hosted instance
 * (ORS_URL). Any failure falls back to the planner's straight-line estimate.
 *
 * - Walking: `foot-walking` with ORS's *quiet* and *green* weightings (streets away from traffic
 *   noise, through parks), and steps avoided for reduced mobility, pushchairs and low vision.
 * - Wheelchair: `wheelchair` profile with slope, kerb and width limits.
 * The key stays on the server; the browser only ever talks to /api.
 */
import config from '../config.js';
import { planSensoryRoute } from './sensoryRoute.js';
import { PLANNER_TEXT, pickLang } from '../i18n.js';

export const ORS_ATTRIBUTION = '© openrouteservice.org by HeiGIT · © OpenStreetMap contributors';

/** Wheelchair limits sent to ORS (conservative, can be tuned per user later). */
export const WHEELCHAIR_LIMITS = Object.freeze({
  maximum_incline: 6, // %
  maximum_sloped_kerb: 0.06, // m
  minimum_width: 0.9, // m
});

const AVOID_STEPS_FOR = ['mobilite_reduite', 'poussette', 'malvoyant'];
const QUIET_FOR = ['bruit', 'foule'];

/** Which ORS profile and options suit this person. */
export function routingProfile({ accessibility = [], sensory = [] } = {}) {
  if (accessibility.includes('fauteuil')) {
    return {
      profile: 'wheelchair',
      kind: 'wheelchair',
      options: { profile_params: { restrictions: { ...WHEELCHAIR_LIMITS } } },
    };
  }
  const sensitive = sensory.some((s) => QUIET_FOR.includes(s)) || accessibility.includes('sensoriel');
  return {
    profile: 'foot-walking',
    kind: 'quiet',
    options: {
      ...(accessibility.some((a) => AVOID_STEPS_FOR.includes(a)) && { avoid_features: ['steps'] }),
      // ORS weightings, 0..1: how strongly to prefer quiet / green streets.
      profile_params: { weightings: { quiet: sensitive ? 1 : 0.6, green: sensitive ? 0.8 : 0.5 } },
    },
  };
}

const pointKey = (p) => `${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;
const legKey = (a, b) => `${pointKey(a)}>${pointKey(b)}`;
const lngLat = (p) => [p.lng, p.lat];

/** Small in-memory LRU so repeated plans don't spend the daily ORS quota. */
class Lru {
  constructor(max) {
    this.max = max;
    this.map = new Map();
  }
  get(key) {
    if (!this.map.has(key)) return undefined;
    const value = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }
  set(key, value) {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.max) this.map.delete(this.map.keys().next().value);
  }
}

export class RoutingError extends Error {}

export function createOrsClient({ baseUrl, apiKey, fetchImpl = globalThis.fetch, timeoutMs = 10_000 } = {}) {
  const cache = new Lru(1000);
  const base = baseUrl.replace(/\/+$/, '');

  async function post(path, body) {
    const cacheKey = `${path} ${JSON.stringify(body)}`;
    const hit = cache.get(cacheKey);
    if (hit) return hit;
    let response;
    try {
      response = await fetchImpl(`${base}${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, application/geo+json',
          ...(apiKey && { Authorization: apiKey }),
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      throw new RoutingError(`openrouteservice unreachable: ${error.message}`);
    }
    if (!response.ok) throw new RoutingError(`openrouteservice HTTP ${response.status}`);
    const data = await response.json();
    cache.set(cacheKey, data);
    return data;
  }

  return {
    /** Street distance (km) between every pair of points; null where no route exists. */
    async matrix(profile, points) {
      const data = await post(`/v2/matrix/${profile}`, { locations: points.map(lngLat), metrics: ['distance'] });
      if (!Array.isArray(data.distances)) throw new RoutingError('openrouteservice: no distance matrix');
      return data.distances.map((row) => row.map((m) => (Number.isFinite(m) ? m / 1000 : null)));
    },

    /** One leg: { km, geometry: [[lat, lng], …] }. */
    async directions(profile, from, to, options) {
      const data = await post(`/v2/directions/${profile}/geojson`, {
        coordinates: [lngLat(from), lngLat(to)],
        instructions: false,
        units: 'm',
        ...(options && { options }),
      });
      const feature = data.features?.[0];
      const coords = feature?.geometry?.coordinates;
      const distance = feature?.properties?.summary?.distance;
      if (!Array.isArray(coords) || !Number.isFinite(distance)) throw new RoutingError('openrouteservice: no route');
      // GeoJSON is [lng, lat]; Leaflet wants [lat, lng]. Round to ~1 m to keep responses small.
      const geometry = coords.map(([lng, lat]) => [Math.round(lat * 1e5) / 1e5, Math.round(lng * 1e5) / 1e5]);
      return { km: distance / 1000, geometry };
    },
  };
}

/** Default client from the environment, or null when street routing is off. */
let defaultClient;
export function defaultRoutingClient() {
  if (config.routingMode === 'estimate') return null;
  if (!config.orsApiKey && !config.orsUrlIsCustom) return null;
  defaultClient ??= createOrsClient({ baseUrl: config.orsUrl, apiKey: config.orsApiKey });
  return defaultClient;
}

/**
 * Plans the sensory route on real streets when a client is available:
 * 1. a distance matrix orders the stops on real walking distances;
 * 2. each chosen leg is fetched with the quiet (or wheelchair) options, for its shape and length;
 * 3. the plan is recomputed with those lengths (legs it then needs are fetched once more).
 */
export async function planWithStreets(request, client = defaultRoutingClient()) {
  if (!client) return { ...planSensoryRoute(request), routing: { source: 'estimate' } };
  const T = PLANNER_TEXT[pickLang(request.lang)];
  const estimateAfterFailure = () => {
    const route = planSensoryRoute(request);
    return { ...route, warnings: [T.routingFailed, ...route.warnings], routing: { source: 'estimate', failed: true } };
  };

  const { profile, kind, options } = routingProfile(request);
  const points = [...(request.start ? [request.start] : []), ...request.stops];
  const matrixKm = new Map();
  const legs = new Map();
  const streets = {
    km: (a, b) => legs.get(legKey(a, b))?.km ?? matrixKm.get(legKey(a, b)) ?? undefined,
    geometry: (a, b) => legs.get(legKey(a, b))?.geometry,
  };

  try {
    const table = await client.matrix(profile, points);
    points.forEach((a, i) =>
      points.forEach((b, j) => {
        if (i !== j && table[i]?.[j] != null) matrixKm.set(legKey(a, b), table[i][j]);
      }),
    );
  } catch (error) {
    console.warn('[routing]', error.message);
    return estimateAfterFailure();
  }

  let failedLegs = 0;
  let route;
  for (let pass = 0; pass < 3; pass += 1) {
    route = planSensoryRoute(request, { streets });
    const missing = route.steps.filter((s) => s.type === 'walk' && !legs.has(legKey(s.from, s.toPoint)));
    if (!missing.length) break;
    await Promise.all(
      missing.map(async (s) => {
        try {
          legs.set(legKey(s.from, s.toPoint), await client.directions(profile, s.from, s.toPoint, options));
        } catch (error) {
          failedLegs += 1;
          console.warn('[routing]', error.message);
          legs.set(legKey(s.from, s.toPoint), {}); // don't retry in this request: keep the matrix distance
        }
      }),
    );
  }

  return {
    ...route,
    warnings: failedLegs > 0 ? [T.routingPartial, ...route.warnings] : route.warnings,
    disclaimer: kind === 'wheelchair' ? T.disclaimerWheelchair : T.disclaimerQuiet,
    routing: { source: 'openrouteservice', profile, kind, partial: failedLegs > 0, attribution: ORS_ATTRIBUTION },
  };
}
