// Ported from Sensory-Safe Scanner (https://github.com/AsmaShoukat8/Sensory-safe),
// by Asma Shoukat and Mariam Azeem, used with the authors' permission.
//
// Pure part of the scan: image statistics (+ optional vision output) -> translated report.
// No Node-only imports, so the browser preview can run it too.
import { lightingFactor, clutterFactor, crowdsFactor, patternsFactor, colorFactor } from './factors.js';
import { calmScore, findCalmestArea, buildSummary, buildFixes, weightsFor } from './score.js';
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

/**
 * @param stats result of computeStats()
 * @param vision vision output or null
 * @param warnings array of { key } notes
 */
export function buildReport(stats, vision, { triggers = new Set(), sensitivity = 'medium', lang, warnings = [] } = {}) {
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
