import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';

process.env.SUGGESTION_MODE = 'mock';
process.env.ANTHROPIC_API_KEY = '';
process.env.ROUTING_MODE = 'estimate'; // never call openrouteservice from tests

const { default: request } = await import('supertest');
const { createApp } = await import('../server/app.js');
const { planSensoryRoute, sensoryLoad, haversineKm } = await import('../server/services/sensoryRoute.js');

const calm = { noise: 'faible', crowd: 'faible', light: 'faible', smell: 'faible', quietSpace: 'banc à l’ombre', calmHours: '' };
const loud = { noise: 'eleve', crowd: 'eleve', light: 'eleve', smell: 'eleve', quietSpace: '', calmHours: 'en semaine à 10h' };

// Four places a few hundred metres apart in central Paris.
const stops = [
  { name: 'Grand magasin', category: 'shopping', lat: 48.8738, lng: 2.332, sensory: loud },
  { name: 'Salle de concert', category: 'spectacles', lat: 48.872, lng: 2.3316, sensory: loud },
  { name: 'Jardin', category: 'nature', lat: 48.8634, lng: 2.3275, sensory: calm },
  { name: 'Petit musée', category: 'culture', lat: 48.8606, lng: 2.3376, sensory: { ...calm, noise: 'modere' } },
];

const visitsOf = (route) => route.steps.filter((s) => s.type === 'visit');

describe('sensoryLoad', () => {
  test('ranges from 0 (calm) to 10 (intense)', () => {
    assert.equal(sensoryLoad(calm).load, 0);
    assert.equal(sensoryLoad(loud).load, 10);
  });

  test('weights the dimensions the user is sensitive to', () => {
    const noisyOnly = { ...calm, noise: 'eleve' };
    assert.ok(sensoryLoad(noisyOnly, ['bruit']).load > sensoryLoad(noisyOnly).load);
    assert.ok(sensoryLoad(noisyOnly, ['lumiere']).load < sensoryLoad(noisyOnly).load);
  });

  test('missing data counts as moderate and is flagged uncertain', () => {
    assert.deepEqual(sensoryLoad(undefined), { load: 5, uncertain: true });
  });
});

describe('planSensoryRoute', () => {
  test('never places two intense stops back to back and ends calm', () => {
    const route = planSensoryRoute({ stops, duration: 'journee', sensory: ['bruit', 'foule'] });
    const visits = visitsOf(route);
    assert.equal(visits.length, 4);
    for (let i = 1; i < visits.length; i += 1) {
      assert.ok(!(visits[i].level === 'intense' && visits[i - 1].level === 'intense'), 'intense stops adjacent');
    }
    assert.equal(visits.at(-1).level, 'calm');
  });

  test('inserts a quiet break before energy runs out', () => {
    const route = planSensoryRoute({ stops, duration: 'journee', sensory: ['bruit', 'foule', 'lumiere'] });
    assert.ok(route.summary.breaks >= 1);
    const brk = route.steps.find((s) => s.type === 'break');
    assert.ok(brk.advice.length > 0);
  });

  test('drops the most draining stops to fit the time available', () => {
    const route = planSensoryRoute({ stops, duration: '1h' });
    assert.ok(route.skipped.length > 0);
    assert.ok(route.summary.totalMinutes <= 90 || route.summary.stops === 1);
    // Calm places are kept first.
    assert.ok(visitsOf(route).every((v) => v.level !== 'intense'));
  });

  test('builds a consistent timeline from the start time', () => {
    const route = planSensoryRoute({ stops, duration: 'journee', startTime: '09:30' });
    assert.equal(route.steps[0].type, 'start');
    assert.equal(route.steps[0].time, '09:30');
    assert.equal(route.summary.startTime, '09:30');
    const [h, m] = route.summary.endTime.split(':').map(Number);
    assert.equal(h * 60 + m - (9 * 60 + 30), route.summary.totalMinutes);
  });

  test('is slower for wheelchair and reduced-mobility users', () => {
    const base = planSensoryRoute({ stops, duration: 'journee' });
    const slow = planSensoryRoute({ stops, duration: 'journee', accessibility: ['mobilite_reduite'] });
    assert.ok(slow.summary.walkingMinutes > base.summary.walkingMinutes);
  });

  test('gives predictability and sensory tips', () => {
    const route = planSensoryRoute({ stops, duration: 'journee', sensory: ['bruit', 'imprevus'] });
    const loudVisit = visitsOf(route).find((v) => v.name === 'Salle de concert');
    assert.ok(loudVisit.tips.some((t) => /casque/.test(t)));
    assert.ok(loudVisit.tips.some((t) => /Durée prévue/.test(t)));
    assert.ok(loudVisit.tips.some((t) => /en semaine à 10h/.test(t)));
  });

  test('starts from the user position when provided', () => {
    const start = { lat: 48.8698, lng: 2.3319 };
    const route = planSensoryRoute({ stops, duration: 'journee', start });
    assert.deepEqual(route.path[0], [start.lat, start.lng]);
    assert.equal(route.path.length, 5);
  });
});

describe('haversineKm', () => {
  test('Opéra → Louvre is about 1.3 km', () => {
    const d = haversineKm({ lat: 48.872, lng: 2.3316 }, { lat: 48.8606, lng: 2.3376 });
    assert.ok(d > 1.2 && d < 1.45, String(d));
  });
});

describe('POST /api/route', () => {
  let app;
  before(() => {
    app = createApp();
  });

  test('plans a route from demo suggestions end to end', async () => {
    const prefs = {
      city: 'Paris',
      accessibility: ['sensoriel'],
      interests: ['culture', 'nature'],
      sensory: ['bruit', 'foule'],
      company: 'seul',
      budget: 'moyen',
      duration: 'journee',
    };
    const suggestions = await request(app).post('/api/suggestions').send(prefs);
    assert.equal(suggestions.status, 200);
    const first = suggestions.body.activities[0];
    assert.ok(first.sensory, 'demo activities carry a sensory profile');

    const res = await request(app)
      .post('/api/route')
      .send({
        stops: suggestions.body.activities.map(({ name, category, lat, lng, sensory }) => ({ name, category, lat, lng, sensory })),
        accessibility: prefs.accessibility,
        sensory: prefs.sensory,
        duration: prefs.duration,
        startTime: '10:00',
      });
    assert.equal(res.status, 200);
    assert.ok(res.body.summary.stops >= 1);
    assert.ok(Array.isArray(res.body.steps));
    assert.ok(res.body.disclaimer);
  });

  test('rejects unknown fields and bad values', async () => {
    const res = await request(app)
      .post('/api/route')
      .send({ stops: [{ ...stops[0], evil: true }], duration: 'journee' });
    assert.equal(res.status, 400);

    const badTime = await request(app).post('/api/route').send({ stops, duration: 'journee', startTime: '25:00' });
    assert.equal(badTime.status, 400);

    const tooMany = await request(app)
      .post('/api/route')
      .send({ stops: Array.from({ length: 9 }, () => stops[0]), duration: 'journee' });
    assert.equal(tooMany.status, 400);
  });
});

describe('languages', () => {
  let app;
  before(() => {
    app = createApp();
  });

  test('planner texts follow the requested language', () => {
    const en = planSensoryRoute({ stops, duration: 'journee', sensory: ['bruit'], lang: 'en' });
    const ga = planSensoryRoute({ stops, duration: 'journee', sensory: ['bruit'], lang: 'ga' });
    const fr = planSensoryRoute({ stops, duration: 'journee', sensory: ['bruit'] });
    assert.match(en.disclaimer, /straight-line/);
    assert.match(ga.disclaimer, /líne dhíreach/);
    assert.match(fr.disclaimer, /vol d’oiseau/);
    const loudVisit = (r) => r.steps.find((s) => s.name === 'Salle de concert');
    assert.match(loudVisit(en).tips[0], /ear defenders/);
    assert.match(loudVisit(ga).tips[0], /cosantóirí cluas/);
    // Level keys never change; only the label does.
    assert.equal(loudVisit(ga).level, 'intense');
    assert.equal(loudVisit(ga).levelLabel, 'dian');
  });

  test('GET /api/options is translated', async () => {
    const en = await request(app).get('/api/options?lang=en');
    const ga = await request(app).get('/api/options?lang=ga');
    const fallback = await request(app).get('/api/options?lang=xx');
    assert.equal(en.body.accessibility.fauteuil, 'Wheelchair');
    assert.equal(ga.body.accessibility.fauteuil, 'Cathaoir rothaí');
    assert.equal(fallback.body.accessibility.fauteuil, 'Fauteuil roulant');
    // Same keys in every language.
    assert.deepEqual(Object.keys(en.body.sensory), Object.keys(ga.body.sensory));
  });

  test('demo suggestions come back in English and Irish', async () => {
    const prefs = { city: 'Paris', accessibility: ['fauteuil'], interests: ['nature'], company: 'seul', budget: 'gratuit', duration: '1h' };
    const en = await request(app).post('/api/suggestions').send({ ...prefs, lang: 'en' });
    const ga = await request(app).post('/api/suggestions').send({ ...prefs, lang: 'ga' });
    const tuileriesEn = en.body.activities.find((a) => a.name === 'Jardin des Tuileries');
    const tuileriesGa = ga.body.activities.find((a) => a.name === 'Jardin des Tuileries');
    assert.match(tuileriesEn.description, /garden/);
    assert.match(tuileriesGa.description, /Gairdín/);
    assert.match(tuileriesGa.sensory.quietSpace, /scáth/);
  });

  test('errors are translated and unknown languages rejected', async () => {
    const bad = await request(app).post('/api/route').send({ stops, duration: 'never', lang: 'ga' });
    assert.equal(bad.status, 400);
    assert.equal(bad.body.error, 'Foirm neamhbhailí.');
    const unknown = await request(app).post('/api/route').send({ stops, duration: 'journee', lang: 'de' });
    assert.equal(unknown.status, 400);
  });
});
