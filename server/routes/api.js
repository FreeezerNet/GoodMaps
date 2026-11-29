import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import config, { useAi } from '../config.js';
import { OPTIONS, preferencesSchema, routeRequestSchema } from '../schemas.js';
import { getSuggestions } from '../services/suggestionService.js';
import { SuggestionError } from '../services/aiSuggestions.js';
import { planSensoryRoute } from '../services/sensoryRoute.js';

const router = Router();

// AI calls cost money: throttle them per IP.
const suggestionLimiter = rateLimit({
  windowMs: 60_000,
  limit: config.rateLimitPerMinute,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Trop de demandes, réessayez dans une minute.' },
});

// Route planning is local computation (no AI cost) but still CPU work: throttle loosely.
const routeLimiter = rateLimit({
  windowMs: 60_000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Trop de demandes, réessayez dans une minute.' },
});

const invalid = (res, error) =>
  res.status(400).json({
    error: 'Formulaire invalide.',
    details: error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
  });

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', mode: useAi() ? 'ai' : 'demo' });
});

/** Form choices, so the front-end never hard-codes them. */
router.get('/options', (_req, res) => {
  res.json(OPTIONS);
});

router.post('/suggestions', suggestionLimiter, async (req, res, next) => {
  const parsed = preferencesSchema.safeParse(req.body);
  if (!parsed.success) return invalid(res, parsed.error);

  try {
    const result = await getSuggestions(parsed.data);
    return res.json(result);
  } catch (error) {
    if (error instanceof SuggestionError) {
      return res.status(error.status).json({ error: error.message });
    }
    return next(error);
  }
});

/** Sensory-friendly itinerary through the suggested places (deterministic, offline). */
router.post('/route', routeLimiter, (req, res) => {
  const parsed = routeRequestSchema.safeParse(req.body);
  if (!parsed.success) return invalid(res, parsed.error);
  return res.json(planSensoryRoute(parsed.data));
});

export default router;
