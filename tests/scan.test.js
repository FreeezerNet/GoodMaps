// Room-scan tests. The pixel-analysis cases are adapted from Sensory-Safe Scanner's own suite
// (https://github.com/AsmaShoukat8/Sensory-safe), used with the authors' permission.
import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

process.env.SUGGESTION_MODE = 'mock'; // no vision model: never calls the paid API
process.env.ANTHROPIC_API_KEY = '';
process.env.ROUTING_MODE = 'estimate'; // never call openrouteservice from tests

const { default: sharp } = await import('sharp');
const { default: request } = await import('supertest');
const { createApp } = await import('../server/app.js');
const { analyzeBuffer, triggersFromSensory, levelFromScore } = await import('../server/services/scan/analyze.js');

const W = 640;
const H = 480;
const png = (svg) => sharp(Buffer.from(svg)).png().toBuffer();
const svg = (body, bg = '#b9b4ab') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${body}</svg>`;
const factor = (r, key) => r.factors.find((f) => f.key === key);

let plain, stripes, panels, neon, cafe;
before(async () => {
  plain = await png(svg(''));
  const bars = Array.from({ length: 16 }, (_, i) => `<rect x="${400 + i * 15}" y="60" width="7" height="360" fill="#222"/>`).join('');
  stripes = await png(svg(bars));
  const lights = [60, 250, 440].map((x) => `<rect x="${x}" y="15" width="130" height="50" fill="#fff"/>`).join('');
  panels = await png(svg(lights, '#6b665e'));
  neon = await png(svg('', '#ff1a1a'));
  cafe = await readFile(new URL('./fixtures/cafe-room.png', import.meta.url));
});

describe('room scan analysis', () => {
  test('plain wall scores calm', async () => {
    const r = await analyzeBuffer(plain, { lang: 'en' });
    assert.equal(r.level, 'calm');
    assert.equal(r.label, 'Calm');
    assert.ok(r.calmScore >= 80, `score ${r.calmScore}`);
    assert.equal(r.factors.length, 4); // no Crowds factor without a vision model
    assert.equal(r.mode, 'pixels-only');
  });

  test('striped wall is detected on the right side', async () => {
    const r = await analyzeBuffer(stripes, { lang: 'en' });
    const p = factor(r, 'patterns');
    assert.ok(p.score >= 40, `pattern score ${p.score}`);
    assert.ok(p.spots[0].x > 50, `spot x ${p.spots[0].x}`);
    assert.match(p.note, /on the right|in the .*right/);
    assert.equal(factor(await analyzeBuffer(plain), 'patterns').score, 0);
  });

  test('bright ceiling panels are found near the top', async () => {
    const r = await analyzeBuffer(panels, { triggers: new Set(['light']), lang: 'en' });
    const l = factor(r, 'lighting');
    assert.ok(l.score >= 40, `lighting score ${l.score}`);
    assert.ok(l.spots.length >= 2 && l.spots.every((s) => s.y < 30));
    assert.match(l.note, /near the top/);
  });

  test('saturated colour is flagged', async () => {
    assert.ok(factor(await analyzeBuffer(neon), 'color').score >= 60);
  });

  test('same room scores differently per profile and sensitivity', async () => {
    const lightSensitive = await analyzeBuffer(panels, { triggers: new Set(['light', 'glare']) });
    const patternSensitive = await analyzeBuffer(panels, { triggers: new Set(['patterns']) });
    assert.ok(lightSensitive.calmScore < patternSensitive.calmScore);
    const lo = await analyzeBuffer(panels, { sensitivity: 'low' });
    const hi = await analyzeBuffer(panels, { sensitivity: 'high' });
    assert.ok(hi.calmScore < lo.calmScore);
  });

  test('result contract on a real photo', async () => {
    const r = await analyzeBuffer(cafe, { triggers: new Set(['light', 'glare']) });
    assert.ok(Number.isInteger(r.calmScore) && r.calmScore >= 0 && r.calmScore <= 100);
    assert.ok(['calm', 'okay', 'tough'].includes(r.level));
    assert.ok(r.quickFixes.length >= 1 && r.quickFixes.length <= 3);
    for (const f of r.factors) {
      assert.ok(f.score >= 0 && f.score <= 100 && typeof f.note === 'string' && f.name);
      for (const s of f.spots) for (const k of ['x', 'y', 'w', 'h']) assert.ok(s[k] >= 0 && s[k] <= 100);
    }
    const a = r.calmestArea;
    assert.ok(a.x + a.w <= 100.1 && a.y + a.h <= 100.1 && typeof a.note === 'string');
    assert.ok(['faible', 'modere', 'eleve'].includes(r.suggestedProfile.light));
    assert.equal(r.suggestedProfile.crowd, undefined); // not measured without vision
  });

  test('texts follow the language; scores do not', async () => {
    const [fr, en, ga] = await Promise.all(['fr', 'en', 'ga'].map((lang) => analyzeBuffer(panels, { lang })));
    assert.equal(fr.calmScore, ga.calmScore);
    assert.equal(factor(fr, 'lighting').name, 'Éclairage');
    assert.equal(factor(en, 'lighting').name, 'Lighting');
    assert.equal(factor(ga, 'lighting').name, 'Soilsiú');
    assert.match(factor(fr, 'lighting').note, /en hauteur/);
    assert.match(factor(ga, 'lighting').note, /in airde/);
    assert.match(ga.disclaimer, /ní uirlis leighis/);
  });

  test('preferences map to scan triggers and scores to sensory levels', () => {
    assert.deepEqual([...triggersFromSensory(['lumiere', 'foule', 'bruit'])].sort(), ['crowds', 'glare', 'light']);
    assert.equal(levelFromScore(10), 'faible');
    assert.equal(levelFromScore(50), 'modere');
    assert.equal(levelFromScore(90), 'eleve');
  });
});

describe('POST /api/scan', () => {
  let app;
  before(() => {
    app = createApp();
  });

  test('analyses an uploaded photo end to end', async () => {
    const res = await request(app)
      .post('/api/scan')
      .field('lang', 'en')
      .field('sensory', JSON.stringify(['motifs']))
      .field('sensitivity', 'high')
      .attach('image', stripes, { filename: 'room.png', contentType: 'image/png' });
    assert.equal(res.status, 200);
    assert.ok(res.body.calmScore < 80);
    assert.ok(res.body.warnings.some((w) => /People counting is off/.test(w)));
  });

  test('errors are clean, translated JSON', async () => {
    const none = await request(app).post('/api/scan').field('lang', 'ga');
    assert.equal(none.status, 400);
    assert.equal(none.body.error, 'Níor fuarthas aon ghrianghraf.');

    const text = await request(app)
      .post('/api/scan')
      .attach('image', Buffer.from('not an image'), { filename: 'a.txt', contentType: 'text/plain' });
    assert.equal(text.status, 415);

    const fake = await request(app)
      .post('/api/scan')
      .attach('image', Buffer.from('not an image'), { filename: 'a.png', contentType: 'image/png' });
    assert.equal(fake.status, 415);

    const tiny = await sharp({ create: { width: 40, height: 40, channels: 3, background: '#888' } }).png().toBuffer();
    const small = await request(app).post('/api/scan').field('lang', 'fr').attach('image', tiny, 'tiny.png');
    assert.equal(small.status, 422);
    assert.match(small.body.error, /trop petite/);

    const bad = await request(app)
      .post('/api/scan')
      .field('sensory', JSON.stringify(['hack']))
      .attach('image', plain, 'room.png');
    assert.equal(bad.status, 400);
  });

  test('CSP allows the user photo preview (blob:)', async () => {
    const res = await request(app).get('/');
    assert.match(res.headers['content-security-policy'], /img-src[^;]*blob:/);
  });
});
