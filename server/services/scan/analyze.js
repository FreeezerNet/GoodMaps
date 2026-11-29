// Ported from Sensory-Safe Scanner (https://github.com/AsmaShoukat8/Sensory-safe),
// by Asma Shoukat and Mariam Azeem, used with the authors' permission.
// Changes for Good Maps: Claude vision instead of Gemini, translated output (fr/en/ga),
// and suggested sensory levels so a scan can update a place's profile for the route planner.
//
// Orchestrator: image buffer in -> scan result out.
import { loadImage, computeStats } from './imageStats.js';
import { lightingFactor, clutterFactor, crowdsFactor, patternsFactor, colorFactor } from './factors.js';
import { calmScore, findCalmestArea, buildSummary, buildFixes, weightsFor } from './score.js';
import { runVision, visionEnabled } from './vision.js';
import { scanText } from './text.js';

/** Good Maps sensory preferences -> scanner triggers. */
const PREF_TO_TRIGGERS = {
  lumiere: ['light', 'glare'],
  foule: ['crowds'],
  motifs: ['patterns'],
  desordre: ['clutter'],
  couleurs: ['color'],
};
export const triggersFromSensory = (sensory = []) => new Set(sensory.flatMap((s) => PREF_TO_TRIGGERS[s] ?? []));

/** Factor score (0-100, higher = more bothersome) -> Good Maps sensory level. */
export const levelFromScore = (score) => (score < 34 ? 'faible' : score < 67 ? 'modere' : 'eleve');

export async function analyzeBuffer(buffer, { triggers = new Set(), sensitivity = 'medium', lang } = {}) {
  const warnings = [];

  // Pixel analysis and the (optional) vision model run in parallel.
  const visionPromise = visionEnabled()
    ? runVision(buffer, lang).catch((err) => {
        console.warn('[scan] vision failed, continuing without it:', err.message);
        warnings.push({ key: 'warn.visionFailed' });
        return null;
      })
    : Promise.resolve(null);

  const img = await loadImage(buffer);
  const stats = computeStats(img);
  const vision = await visionPromise;
  if (!visionEnabled()) warnings.push({ key: 'warn.visionOff' });

  const results = [lightingFactor(stats), clutterFactor(stats, vision)];
  if (vision) results.push(crowdsFactor(stats, vision));
  results.push(patternsFactor(stats, vision), colorFactor(stats));

  const factors = results.map((r) => r.factor);
  const weights = weightsFor(triggers);
  const { score, label } = calmScore(factors, weights, sensitivity);
  const area = findCalmestArea(stats, results, weights);
  const people = vision?.people.length ?? 0;

  const { T, render } = scanText(lang);
  const lighting = factors.find((f) => f.key === 'lighting');
  const crowds = factors.find((f) => f.key === 'crowds');

  return {
    calmScore: score,
    level: label,
    label: T.labels[label],
    summary: render(buildSummary(factors, weights, label, people)),
    factors: factors.map((f) => ({ key: f.key, name: T.factors[f.key], score: f.score, note: render(f.note), spots: f.spots })),
    calmestArea: { ...area.spot, note: render(area.spot.note) },
    quickFixes: buildFixes(factors, weights, area).map(render),
    // What this scan suggests for the place's sensory profile (used by the route planner).
    suggestedProfile: {
      light: levelFromScore(lighting.score),
      ...(crowds && { crowd: levelFromScore(crowds.score) }),
    },
    mode: vision ? 'pixels+vision' : 'pixels-only',
    warnings: warnings.map(render),
    disclaimer: render({ key: 'disclaimer' }),
  };
}
