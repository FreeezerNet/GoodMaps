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
    accessibility: z.array(z.enum(keysOf(OPTIONS.accessibility))).min(1).max(7),
    interests: z.array(z.enum(keysOf(OPTIONS.interests))).min(1).max(8),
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
});

export const suggestionsSchema = z.object({
  city: z.string(),
  center: z.object({ lat: z.number(), lng: z.number() }),
  activities: z.array(activitySchema),
});
