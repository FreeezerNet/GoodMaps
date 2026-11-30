// Ported from Sensory-Safe Scanner (https://github.com/AsmaShoukat8/Sensory-safe),
// by Asma Shoukat and Mariam Azeem, used with the authors' permission.
// Changes for Places.ie: Claude vision instead of Gemini, translated output (fr/en/ga),
// and suggested sensory levels so a scan can update a place's profile for the route planner.
//
// Server entry point: image buffer in -> scan report out.
import { loadImage, computeStats } from './imageStats.js';
import { runVision, visionEnabled } from './vision.js';
import { buildReport } from './report.js';

export { triggersFromSensory, levelFromScore } from './report.js';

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

  return buildReport(stats, vision, { triggers, sensitivity, lang, warnings });
}
