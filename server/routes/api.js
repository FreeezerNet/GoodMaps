import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import config, { useAi } from '../config.js';
import { OPTIONS, preferencesSchema } from '../schemas.js';
import { getSuggestions } from '../services/suggestionService.js';
import { SuggestionError } from '../services/aiSuggestions.js';

const router = Router();

// AI calls cost money: throttle them per IP.
const suggestionLimiter = rateLimit({
  windowMs: 60_000,
  limit: config.rateLimitPerMinute,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Trop de demandes, réessayez dans une minute.' },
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
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Formulaire invalide.',
      details: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    });
  }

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

export default router;
