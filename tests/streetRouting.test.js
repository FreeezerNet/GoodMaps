import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

process.env.SUGGESTION_MODE = 'mock';
process.env.ANTHROPIC_API_KEY = '';
process.env.ROUTING_MODE = 'estimate';

const { createOrsClient, planWithStreets, routingProfile, WHEELCHAIR_LIMITS } = await import(
  '../server/services/streetRouting.js'
);
const { haversineKm } = await import('../server/services/sensoryRoute.js');

const calm = { noise: 'faible', crowd: 'faible', light: 'faible', smell: 'faible', quietSpace: '', calmHours: '' };
const loud = { noise: 'eleve', crowd: 'eleve', light: 'eleve', smell: 'eleve', quietSpace: '', calmHours: '' };
const stops = [
  { name: 'Concert', category: 'spectacles', lat: 48.872, lng: 2.3316, sensory: loud },
  { name: 'Jardin', category: 'nature', lat: 48.8634, lng: 2.3275, sensory: calm },
  { name: 'Musée', category: 'culture', lat: 48.8606, lng: 2.3376, sensory: calm },
];
const request = { stops, duration: 'journee', sensory: ['bruit'], lang: 'en' };

/** Fake ORS: real streets are 1.5× the straight line, routes bend through a midpoint. */
function fakeOrs({ failMatrix = false, failDirections = false } = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, body, headers: init.headers });
    if (url.includes('/matrix/')) {
      if (failMatrix) return new Response('{}', { status: 503 });
      const pts = body.locations.map(([lng, lat]) => ({ lat, lng }));
      return Response.json({ distances: pts.map((a) => pts.map((b) => haversineKm(a, b) * 1500)) });
    }
    if (failDirections) return new Response('{}', { status: 500 });
    const [[lng1, lat1], [lng2, lat2]] = body.coordinates;
    const mid = [(lng1 + lng2) / 2 + 0.001, (lat1 + lat2) / 2];
    const distance = haversineKm({ lat: lat1, lng: lng1 }, { lat: lat2, lng: lng2 }) * 1600;
    return Response.json({
      features: [{ geometry: { coordinates: [[lng1, lat1], mid, [lng2, lat2]] }, properties: { summary: { distance } } }],
    });
  };
  return { calls, client: createOrsClient({ baseUrl: 'https://ors.test/', apiKey: 'test-key', fetchImpl }) };
}

describe('routing profile', () => {
  test('quiet walking with stronger weighting for noise/crowd sensitivity', () => {
    const p = routingProfile({ sensory: ['bruit'] });
    assert.equal(p.profile, 'foot-walking');
    assert.equal(p.options.profile_params.weightings.quiet, 1);
    assert.equal(routingProfile({}).options.profile_params.weightings.quiet, 0.6);
    assert.equal(p.options.avoid_features, undefined);
    assert.deepEqual(routingProfile({ accessibility: ['poussette'] }).options.avoid_features, ['steps']);
  });

  test('wheelchair users get the wheelchair profile with slope and kerb limits', () => {
    const p = routingProfile({ accessibility: ['fauteuil'], sensory: ['bruit'] });
    assert.equal(p.profile, 'wheelchair');
    assert.deepEqual(p.options.profile_params.restrictions, { ...WHEELCHAIR_LIMITS });
  });
});

describe('planWithStreets', () => {
  test('uses real street distances and shapes, and sends the quiet options', async () => {
    const { client, calls } = fakeOrs();
    const route = await planWithStreets(request, client);
    assert.equal(route.routing.source, 'openrouteservice');
    assert.equal(route.routing.kind, 'quiet');
    assert.match(route.routing.attribution, /OpenStreetMap/);
    assert.match(route.disclaimer, /quiet and green streets/);

    const walks = route.steps.filter((s) => s.type === 'walk');
    assert.ok(walks.length >= 1);
    for (const w of walks) {
      assert.equal(w.estimated, false);
      assert.equal(w.geometry.length, 3); // the bent street shape, not a straight line
      const straight = haversineKm(w.from, w.toPoint);
      assert.ok(Math.abs(w.distanceKm - straight * 1.6) < 0.02, `${w.distanceKm} vs ${straight * 1.6}`);
    }
    // The map line follows the streets: start + 2 points per leg after the first point.
    assert.ok(route.path.length > route.summary.stops);

    const matrix = calls.find((c) => c.url === 'https://ors.test/v2/matrix/foot-walking');
    assert.ok(matrix, 'matrix called');
    const directions = calls.filter((c) => c.url.endsWith('/v2/directions/foot-walking/geojson'));
    assert.equal(directions.length, walks.length);
    assert.equal(directions[0].body.options.profile_params.weightings.quiet, 1);
    assert.equal(directions[0].headers.Authorization, 'test-key');
  });

  test('repeated plans are served from the cache', async () => {
    const { client, calls } = fakeOrs();
    await planWithStreets(request, client);
    const first = calls.length;
    await planWithStreets(request, client);
    assert.equal(calls.length, first);
  });

  test('wheelchair routes say so', async () => {
    const { client, calls } = fakeOrs();
    const route = await planWithStreets({ ...request, accessibility: ['fauteuil'], lang: 'ga' }, client);
    assert.equal(route.routing.kind, 'wheelchair');
    assert.match(route.disclaimer, /cathaoir rothaí/);
    assert.ok(calls.some((c) => c.url.includes('/v2/directions/wheelchair/geojson')));
  });

  test('falls back to estimates when openrouteservice is down', async () => {
    const down = await planWithStreets(request, fakeOrs({ failMatrix: true }).client);
    assert.equal(down.routing.source, 'estimate');
    assert.equal(down.routing.failed, true);
    assert.match(down.warnings[0], /unavailable/);
    assert.ok(down.steps.filter((s) => s.type === 'walk').every((s) => s.estimated));

    const partial = await planWithStreets(request, fakeOrs({ failDirections: true }).client);
    assert.equal(partial.routing.partial, true);
    assert.match(partial.warnings[0], /could not be routed/);
    // Matrix distances still count, only the shapes are missing.
    assert.ok(partial.steps.filter((s) => s.type === 'walk').every((s) => !s.estimated && !s.geometry));
  });

  test('without a client, the straight-line estimate is used', async () => {
    const route = await planWithStreets(request, null);
    assert.deepEqual(route.routing, { source: 'estimate' });
  });
});
