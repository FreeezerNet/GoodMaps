/**
 * Offline demo data (Paris), used when no ANTHROPIC_API_KEY is configured
 * or when SUGGESTION_MODE=mock. Lets the app run end-to-end without any API cost.
 * Sensory profiles are indicative examples for the route planner demo.
 */
import { sensoryLoad } from './sensoryRoute.js';
import { localizeActivity } from './mockTranslations.js';

const PARIS_CENTER = { lat: 48.8698, lng: 2.3319 };

const ACTIVITIES = [
  {
    name: "Visite de l'Opéra Garnier",
    category: 'patrimoine',
    description:
      "Explorez l'Opéra Garnier et son architecture magnifique avec des installations pour les PMR.",
    address: 'Place de l’Opéra, 75009 Paris',
    lat: 48.872,
    lng: 2.3316,
    accessibilityFeatures: ['Entrée PMR rotonde de l’Empereur', 'Ascenseurs', 'Places réservées en salle'],
    openingHours: '10h – 17h, tous les jours',
    priceRange: 'moyen',
    bookingUrl: 'https://www.operadeparis.fr/visites/palais-garnier',
    phone: '+33171252423',
    sensory: { noise: 'modere', crowd: 'eleve', light: 'modere', smell: 'faible', quietSpace: '', calmHours: 'En semaine, dès l’ouverture' },
  },
  {
    name: 'Musée du Louvre',
    category: 'culture',
    description:
      'Le plus grand musée du monde, entièrement accessible en fauteuil grâce à ses ascenseurs et prêts de fauteuils.',
    address: 'Rue de Rivoli, 75001 Paris',
    lat: 48.8606,
    lng: 2.3376,
    accessibilityFeatures: ['Accès prioritaire Pyramide', 'Prêt de fauteuils', 'Visites en LSF', 'Ascenseurs'],
    openingHours: '9h – 18h, fermé le mardi',
    priceRange: 'moyen',
    bookingUrl: 'https://www.louvre.fr',
    phone: '+33140205050',
    sensory: { noise: 'eleve', crowd: 'eleve', light: 'modere', smell: 'faible', quietSpace: '', calmHours: 'En semaine, dès l’ouverture' },
  },
  {
    name: "Musée d'Orsay",
    category: 'culture',
    description:
      'Chefs-d’œuvre impressionnistes dans une ancienne gare, avec parcours adaptés et audioguides descriptifs.',
    address: "Esplanade Valéry Giscard d'Estaing, 75007 Paris",
    lat: 48.86,
    lng: 2.3266,
    accessibilityFeatures: ['Entrée C prioritaire', 'Audiodescription', 'Boucles magnétiques'],
    openingHours: '9h30 – 18h, fermé le lundi',
    priceRange: 'moyen',
    bookingUrl: 'https://www.musee-orsay.fr',
    phone: '+33140494814',
    sensory: { noise: 'modere', crowd: 'eleve', light: 'modere', smell: 'faible', quietSpace: '', calmHours: 'En semaine, dès l’ouverture' },
  },
  {
    name: 'Jardin des Tuileries',
    category: 'nature',
    description: 'Grand jardin à la française aux allées larges et planes, idéal pour une balade au calme.',
    address: 'Place de la Concorde, 75001 Paris',
    lat: 48.8634,
    lng: 2.3275,
    accessibilityFeatures: ['Allées planes', 'Toilettes adaptées', 'Nombreux bancs'],
    openingHours: '7h – 21h',
    priceRange: 'gratuit',
    bookingUrl: '',
    phone: '',
    sensory: { noise: 'faible', crowd: 'modere', light: 'modere', smell: 'faible', quietSpace: 'allées latérales ombragées, côté rue de Rivoli', calmHours: 'Tôt le matin' },
  },
  {
    name: 'Jardin du Luxembourg',
    category: 'detente',
    description: 'Parc emblématique avec bassins et chaises en libre accès, accès de plain-pied par plusieurs entrées.',
    address: 'Rue de Médicis, 75006 Paris',
    lat: 48.8462,
    lng: 2.3372,
    accessibilityFeatures: ['Entrées de plain-pied', 'Toilettes PMR', 'Allées stabilisées'],
    openingHours: '7h30 – coucher du soleil',
    priceRange: 'gratuit',
    bookingUrl: '',
    phone: '',
    sensory: { noise: 'faible', crowd: 'modere', light: 'faible', smell: 'faible', quietSpace: 'chaises en libre accès dans les allées latérales', calmHours: 'Tôt le matin, en semaine' },
  },
  {
    name: 'Musée du quai Branly – Jacques Chirac',
    category: 'culture',
    description: 'Arts d’Afrique, d’Asie, d’Océanie et des Amériques, avec une rampe centrale qui dessert tout le musée.',
    address: '37 quai Branly, 75007 Paris',
    lat: 48.8609,
    lng: 2.2977,
    accessibilityFeatures: ['Rampe d’accès', 'Parcours tactile', 'Prêt de fauteuils'],
    openingHours: '10h30 – 19h, fermé le lundi',
    priceRange: 'petit',
    bookingUrl: 'https://www.quaibranly.fr',
    phone: '',
    sensory: { noise: 'faible', crowd: 'modere', light: 'faible', smell: 'faible', quietSpace: 'jardin du musée', calmHours: 'En semaine, en fin de matinée' },
  },
  {
    name: 'Philharmonie de Paris',
    category: 'spectacles',
    description: 'Concerts dans une salle spectaculaire, avec emplacements fauteuil et boucles magnétiques.',
    address: '221 avenue Jean-Jaurès, 75019 Paris',
    lat: 48.8919,
    lng: 2.3937,
    accessibilityFeatures: ['Places fauteuil', 'Boucles magnétiques', 'Concerts en LSF'],
    openingHours: 'Selon programmation',
    priceRange: 'moyen',
    bookingUrl: 'https://philharmoniedeparis.fr',
    phone: '',
    sensory: { noise: 'eleve', crowd: 'eleve', light: 'modere', smell: 'faible', quietSpace: '', calmHours: 'Hors soirs de concert' },
  },
  {
    name: 'Galeries Lafayette Haussmann',
    category: 'shopping',
    description: 'Grand magasin historique et sa coupole, terrasse panoramique gratuite accessible par ascenseur.',
    address: '40 boulevard Haussmann, 75009 Paris',
    lat: 48.8738,
    lng: 2.332,
    accessibilityFeatures: ['Ascenseurs', 'Toilettes adaptées', 'Terrasse accessible'],
    openingHours: '10h – 20h30',
    priceRange: 'gratuit',
    bookingUrl: 'https://haussmann.galerieslafayette.com',
    phone: '',
    sensory: { noise: 'eleve', crowd: 'eleve', light: 'eleve', smell: 'eleve', quietSpace: 'terrasse panoramique (hors affluence)', calmHours: 'En semaine, à l’ouverture' },
  },
  {
    name: 'Cité des sciences et de l’industrie',
    category: 'sport',
    description: 'Expositions interactives pour toute la famille, bâtiment de plain-pied et ascenseurs partout.',
    address: '30 avenue Corentin-Cariou, 75019 Paris',
    lat: 48.8957,
    lng: 2.388,
    accessibilityFeatures: ['Accès de plain-pied', 'Prêt de fauteuils', 'Visites adaptées'],
    openingHours: '9h30 – 18h, fermé le lundi',
    priceRange: 'petit',
    bookingUrl: 'https://www.cite-sciences.fr',
    phone: '',
    sensory: { noise: 'eleve', crowd: 'eleve', light: 'eleve', smell: 'faible', quietSpace: '', calmHours: 'En semaine, hors vacances scolaires' },
  },
];

const BUDGET_ORDER = ['gratuit', 'petit', 'moyen', 'eleve'];

/**
 * Scores each demo activity against the preferences and returns the best matches.
 * Interests matching first, then budget compatibility.
 */
export function getMockSuggestions(prefs) {
  const maxBudget = BUDGET_ORDER.indexOf(prefs.budget);
  const excluded = new Set((prefs.exclude ?? []).map((n) => n.toLowerCase()));

  // Localise first: excluded names come back in the user's language.
  const ranked = ACTIVITIES.map((a) => localizeActivity(a, prefs.lang))
    .filter((a) => !excluded.has(a.name.toLowerCase()))
    .map((a) => {
      let score = prefs.interests.includes(a.category) ? 2 : 0;
      if (BUDGET_ORDER.indexOf(a.priceRange) <= maxBudget) score += 1;
      // Sensory sensitivities: favour calmer places (small tie-breaker, interests still win).
      if (prefs.sensory?.length) score -= sensoryLoad(a.sensory, prefs.sensory).load / 20;
      return { a, score };
    })
    .sort((x, y) => y.score - x.score)
    .slice(0, 5)
    .map(({ a }) => a);

  return {
    city: 'Paris',
    center: prefs.position ?? PARIS_CENTER,
    activities: ranked,
  };
}
