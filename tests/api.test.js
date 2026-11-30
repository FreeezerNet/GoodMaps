import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';

// Force the offline demo mode: tests never call the paid API.
process.env.SUGGESTION_MODE = 'mock';
process.env.ANTHROPIC_API_KEY = '';
process.env.ROUTING_MODE = 'estimate'; // never call openrouteservice from tests

const { default: request } = await import('supertest');
const { createApp } = await import('../server/app.js');
const { sanitize } = await import('../server/services/suggestionService.js');
const { buildUserPrompt } = await import('../server/services/aiSuggestions.js');

const validPrefs = {
  city: 'Paris',
  accessibility: ['fauteuil'],
  interests: ['culture'],
  company: 'famille',
  budget: 'moyen',
  duration: 'demi_journee',
};

describe('API', () => {
  let app;
  before(() => {
    app = createApp();
  });

  test('GET /api/health reports demo mode', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: 'ok', mode: 'demo', routing: 'estimate' });
  });

  test('GET /api/options returns the form choices', async () => {
    const res = await request(app).get('/api/options');
    assert.equal(res.status, 200);
    assert.ok(res.body.accessibility.fauteuil);
    assert.ok(res.body.interests.culture);
  });

  test('POST /api/suggestions returns activities in demo mode', async () => {
    const res = await request(app).post('/api/suggestions').send(validPrefs);
    assert.equal(res.status, 200);
    assert.equal(res.body.mode, 'demo');
    assert.ok(res.body.activities.length > 0);
    const first = res.body.activities[0];
    for (const key of ['name', 'description', 'lat', 'lng', 'accessibilityFeatures']) {
      assert.ok(key in first, `missing ${key}`);
    }
    // Culture matches the interest, so it should rank first.
    assert.equal(first.category, 'culture');
  });

  test('excluded places are not suggested again', async () => {
    const res = await request(app)
      .post('/api/suggestions')
      .send({ ...validPrefs, exclude: ['Musée du Louvre'] });
    assert.equal(res.status, 200);
    assert.ok(!res.body.activities.some((a) => a.name === 'Musée du Louvre'));
  });

  test('rejects invalid input with 400', async () => {
    const res = await request(app)
      .post('/api/suggestions')
      .send({ ...validPrefs, budget: 'illimité', hack: true });
    assert.equal(res.status, 400);
    assert.equal(res.body.error, 'Formulaire invalide.');
  });

  test('rejects suspicious characters in the city', async () => {
    const res = await request(app)
      .post('/api/suggestions')
      .send({ ...validPrefs, city: '<script>alert(1)</script>' });
    assert.equal(res.status, 400);
  });

  test('rejects malformed JSON', async () => {
    const res = await request(app)
      .post('/api/suggestions')
      .set('Content-Type', 'application/json')
      .send('{"city":');
    assert.equal(res.status, 400);
  });

  test('sets security headers', async () => {
    const res = await request(app).get('/');
    assert.equal(res.status, 200);
    assert.ok(res.headers['content-security-policy']);
    assert.equal(res.headers['x-powered-by'], undefined);
  });

  test('unknown API route returns JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    assert.equal(res.status, 404);
  });
});

describe('sanitize', () => {
  test('drops dangerous URLs, bad phones and invalid coordinates', () => {
    const out = sanitize({
      city: 'X',
      center: { lat: 0, lng: 0 },
      activities: [
        { name: 'ok', lat: 1, lng: 1, bookingUrl: 'javascript:alert(1)', phone: '+33 1 23 45 67 89' },
        { name: 'bad', lat: 200, lng: 1, bookingUrl: '', phone: '' },
      ],
    });
    assert.equal(out.activities.length, 1);
    assert.equal(out.activities[0].bookingUrl, '');
    assert.equal(out.activities[0].phone, '+33123456789');
  });
});

describe('prompt', () => {
  test('includes labelled preferences and exclusions', () => {
    const prompt = buildUserPrompt({ ...validPrefs, exclude: ['Musée du Louvre'] });
    assert.match(prompt, /Fauteuil roulant/);
    assert.match(prompt, /Culture & musées/);
    assert.match(prompt, /Musée du Louvre/);
    assert.match(prompt, /Langue de réponse : français/);
    assert.match(buildUserPrompt({ ...validPrefs, lang: 'ga' }), /Langue de réponse : irlandais \(Gaeilge\)/);
  });
});
