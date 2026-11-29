import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import config, { useAi } from '../config.js';
import { preferencesSchema, routeRequestSchema } from '../schemas.js';
import { getSuggestions } from '../services/suggestionService.js';
import { SuggestionError } from '../services/aiSuggestions.js';
import { planSensoryRoute } from '../services/sensoryRoute.js';
import { OPTION_LABELS, errorText, pickLang } from '../i18n.js';

const router = Router();

// AI calls cost money: throttle them per IP.
const suggestionLimiter = rateLimit({
  windowMs: 60_000,
  limit: config.rateLimitPerMinute,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: (req) => ({ error: errorText(req.body?.lang, 'rateLimit') }),
});

// Route planning is local computation (no AI cost) but still CPU work: throttle loosely.
const routeLimiter = rateLimit({
  windowMs: 60_000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: (req) => ({ error: errorText(req.body?.lang, 'rateLimit') }),
});

const invalid = (req, res, error) => {
  const lang = pickLang(req.body?.lang);
  return res.status(400).json({
    error: errorText(lang, 'invalid'),
    // Zod messages are written in French: other languages get the field name only.
    details: error.issues.map((i) => {
      const field = i.path.join('.');
      return { field, message: lang === 'fr' ? i.message : field };
    }),
  });
};

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', mode: useAi() ? 'ai' : 'demo' });
});

/** Form choices (labels in ?lang=fr|en|ga), so the front-end never hard-codes them. */
router.get('/options', (req, res) => {
  res.json(OPTION_LABELS[pickLang(req.query.lang)]);
});

router.post('/suggestions', suggestionLimiter, async (req, res, next) => {
  const parsed = preferencesSchema.safeParse(req.body);
  if (!parsed.success) return invalid(req, res, parsed.error);

  try {
    const result = await getSuggestions(parsed.data);
    return res.json(result);
  } catch (error) {
    if (error instanceof SuggestionError) {
      return res.status(error.status).json({ error: errorText(parsed.data.lang, error.code, ...error.args) });
    }
    return next(error);
  }
});

/** Sensory-friendly itinerary through the suggested places (deterministic, offline). */
router.post('/route', routeLimiter, (req, res) => {
  const parsed = routeRequestSchema.safeParse(req.body);
  if (!parsed.success) return invalid(req, res, parsed.error);
  return res.json(planSensoryRoute(parsed.data));
});

export default router;
