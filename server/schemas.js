import * as z from 'zod/v4';

/** Allowed values for the questionnaire (shared with the front-end via GET /api/options). */
export const OPTIONS = Object.freeze({
  accessibility: {
    fauteuil: 'Fauteuil roulant',
    mobilite_reduite: 'Mobilité réduite (marche difficile)',
    malvoyant: 'Déficience visuelle',
    malentendant: 'Déficience auditive',
    cognitif: 'Handicap cognitif / mental',
    poussette: 'Poussette / jeunes enfants',
    sensoriel: 'Hypersensibilité sensorielle (TSA, TDAH…)',
    aucun: 'Aucun besoin particulier',
  },
  interests: {
    culture: 'Culture & musées',
    nature: 'Nature & parcs',
    gastronomie: 'Gastronomie',
    spectacles: 'Spectacles & musique',
    sport: 'Sport & loisirs',
    shopping: 'Shopping',
    patrimoine: 'Patrimoine & architecture',
    detente: 'Détente & bien-être',
  },
  // Sensory sensitivities: drive the sensory route planner (all optional).
  sensory: {
    bruit: 'Bruit',
    foule: 'Foule',
    lumiere: 'Lumières vives',
    odeurs: 'Odeurs fortes',
    imprevus: 'Besoin de prévisibilité',
  },
  company: {
    seul: 'Seul(e)',
    couple: 'En couple',
    famille: 'En famille',
    amis: 'Entre amis',
  },
  budget: {
    gratuit: 'Gratuit',
    petit: 'Petit budget (< 20 €)',
    moyen: 'Moyen (20 – 50 €)',
    eleve: 'Pas de limite',
  },
  duration: {
    '1h': 'Environ 1 heure',
    demi_journee: 'Une demi-journée',
    journee: 'Une journée',
  },
});

const keysOf = (obj) => Object.keys(obj);

/** Validates what the browser sends. Strict: unknown keys are rejected. */
export const preferencesSchema = z
  .object({
    city: z
      .string()
      .trim()
      .min(2, 'Ville trop courte')
      .max(80, 'Ville trop longue')
      // Letters (incl. accents), spaces, hyphens, apostrophes, digits (arrondissements).
      .regex(/^[\p{L}\p{M}0-9 '’,.-]+$/u, 'Caractères non autorisés dans la ville'),
    accessibility: z.array(z.enum(keysOf(OPTIONS.accessibility))).min(1).max(8),
    interests: z.array(z.enum(keysOf(OPTIONS.interests))).min(1).max(8),
    sensory: z.array(z.enum(keysOf(OPTIONS.sensory))).max(5).optional(),
    company: z.enum(keysOf(OPTIONS.company)),
    budget: z.enum(keysOf(OPTIONS.budget)),
    duration: z.enum(keysOf(OPTIONS.duration)),
    position: z
      .object({
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180),
      })
      .optional(),
    // Names of places already suggested, to get new ideas on "Obtenir des suggestions" again.
    exclude: z.array(z.string().trim().max(120)).max(30).optional(),
  })
  .strict();

/** Intensity of one sensory dimension at a place. */
export const SENSORY_LEVELS = ['faible', 'modere', 'eleve'];
const level = z.enum(SENSORY_LEVELS);

/** Sensory profile of a place, used by the sensory route planner. */
export const sensoryProfileSchema = z.object({
  noise: level.describe('Niveau sonore habituel'),
  crowd: level.describe('Affluence habituelle'),
  light: level.describe('Lumières vives, écrans, flashs'),
  smell: level.describe('Odeurs fortes (cuisine, parfums…)'),
  quietSpace: z.string().describe('Espace calme sur place pour faire une pause, chaîne vide si inconnu'),
  calmHours: z.string().describe('Moments les plus calmes, ex. « en semaine à l’ouverture »'),
});

/** The JSON shape we ask Claude to produce (structured outputs guarantee it). */
export const activitySchema = z.object({
  name: z.string().describe('Nom du lieu ou de l’activité'),
  category: z.enum(keysOf(OPTIONS.interests)),
  description: z.string().describe('2 phrases max, mentionne les équipements d’accessibilité'),
  address: z.string(),
  lat: z.number(),
  lng: z.number(),
  accessibilityFeatures: z.array(z.string()).describe('Équipements concrets : rampe, ascenseur, boucle magnétique…'),
  openingHours: z.string().describe('Horaires habituels, ex. « 10h – 18h, fermé le lundi »'),
  priceRange: z.string(),
  bookingUrl: z.string().describe('URL officielle de réservation ou du site, chaîne vide si inconnue'),
  phone: z.string().describe('Numéro au format international, chaîne vide si inconnu'),
  sensory: sensoryProfileSchema,
});

export const suggestionsSchema = z.object({
  city: z.string(),
  center: z.object({ lat: z.number(), lng: z.number() }),
  activities: z.array(activitySchema),
});

const coords = {
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
};
const shortText = (max) => z.string().trim().max(max);

/**
 * POST /api/route body. The stops come back from the browser, so they are
 * untrusted: every field is bounded and unknown keys are rejected.
 */
export const routeRequestSchema = z
  .object({
    stops: z
      .array(
        z
          .object({
            name: shortText(120).min(1),
            category: z.enum(keysOf(OPTIONS.interests)),
            ...coords,
            sensory: z
              .object({
                noise: level,
                crowd: level,
                light: level,
                smell: level,
                quietSpace: shortText(200).optional(),
                calmHours: shortText(120).optional(),
              })
              .strict()
              .optional(),
          })
          .strict(),
      )
      .min(1)
      .max(8),
    start: z.object(coords).strict().optional(),
    startTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Heure au format HH:MM')
      .optional(),
    accessibility: z.array(z.enum(keysOf(OPTIONS.accessibility))).max(8).optional(),
    sensory: z.array(z.enum(keysOf(OPTIONS.sensory))).max(5).optional(),
    duration: z.enum(keysOf(OPTIONS.duration)),
  })
  .strict();
