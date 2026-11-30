import { Router } from 'express';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import config, { useAi } from '../config.js';
import { preferencesSchema, routeRequestSchema, scanFieldsSchema } from '../schemas.js';
import { analyzeBuffer, triggersFromSensory } from '../services/scan/analyze.js';
import { ScanError } from '../services/scan/imageStats.js';
import { scanErrorText } from '../services/scan/text.js';
import { getSuggestions } from '../services/suggestionService.js';
import { SuggestionError } from '../services/aiSuggestions.js';
import { defaultRoutingClient, planWithStreets } from '../services/streetRouting.js';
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
  res.json({ status: 'ok', mode: useAi() ? 'ai' : 'demo', routing: defaultRoutingClient() ? 'openrouteservice' : 'estimate' });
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
router.post('/route', routeLimiter, async (req, res, next) => {
  const parsed = routeRequestSchema.safeParse(req.body);
  if (!parsed.success) return invalid(req, res, parsed.error);
  try {
    return res.json(await planWithStreets(parsed.data));
  } catch (error) {
    return next(error);
  }
});

/* ---------------- Room scan (ported from Sensory-Safe Scanner) ---------------- */

const SCAN_MAX_MB = 12;

// Photos stay in memory only: never written to disk or logged.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: SCAN_MAX_MB * 1024 * 1024, files: 1, fields: 5, fieldSize: 2048 },
  fileFilter: (_req, file, cb) =>
    file.mimetype.startsWith('image/') ? cb(null, true) : cb(new ScanError(415, 'notImage')),
});

// Image analysis is CPU-heavy (and may call Claude): throttle like suggestions.
const scanLimiter = rateLimit({
  windowMs: 60_000,
  limit: config.rateLimitPerMinute,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: (req) => ({ error: errorText(req.query.lang, 'rateLimit') }),
});

/** Parses the multipart text fields; `sensory` arrives as a JSON string. */
function scanFields(body = {}) {
  let sensory;
  if (body.sensory !== undefined) {
    try {
      sensory = JSON.parse(body.sensory);
    } catch {
      sensory = body.sensory;
    }
  }
  return scanFieldsSchema.safeParse({
    ...(body.lang !== undefined && { lang: body.lang }),
    ...(sensory !== undefined && { sensory }),
    ...(body.sensitivity !== undefined && { sensitivity: body.sensitivity }),
  });
}

router.post('/scan', scanLimiter, (req, res, next) => {
  upload.single('image')(req, res, async (uploadError) => {
    const lang = pickLang(req.body?.lang ?? req.query.lang);
    const fail = (status, code, ...args) => res.status(status).json({ error: scanErrorText(lang, code, ...args) });
    try {
      if (uploadError instanceof multer.MulterError) {
        return uploadError.code === 'LIMIT_FILE_SIZE' ? fail(413, 'tooLarge', SCAN_MAX_MB) : fail(400, 'badField');
      }
      if (uploadError) throw uploadError;
      if (!req.file) return fail(400, 'noImage');
      const fields = scanFields(req.body);
      if (!fields.success) return fail(400, 'badField');
      const result = await analyzeBuffer(req.file.buffer, {
        triggers: triggersFromSensory(fields.data.sensory),
        sensitivity: fields.data.sensitivity ?? 'medium',
        lang,
      });
      return res.json(result);
    } catch (error) {
      if (error instanceof ScanError) return fail(error.status, error.code, ...error.args);
      return next(error);
    }
  });
});

export default router;
