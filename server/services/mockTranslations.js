/**
 * English and Irish versions of the demo activities' texts, keyed by the French name.
 * Proper names and addresses stay as they are; only descriptive text is translated.
 */
export const MOCK_TRANSLATIONS = {
  "Visite de l'Opéra Garnier": {
    en: {
      name: 'Opéra Garnier tour',
      description:
        'Explore the Opéra Garnier and its magnificent architecture, with facilities for people with reduced mobility.',
      accessibilityFeatures: ['Step-free entrance at the Emperor’s rotunda', 'Lifts', 'Reserved seating in the auditorium'],
      openingHours: '10:00 – 17:00, every day',
      calmHours: 'Weekdays, at opening time',
    },
    ga: {
      name: 'Turas ar an Opéra Garnier',
      description:
        'Taiscéal an Opéra Garnier agus a ailtireacht iontach, le háiseanna do dhaoine a bhfuil soghluaisteacht laghdaithe acu.',
      accessibilityFeatures: ['Bealach isteach gan chéimeanna ag rotunda an Impire', 'Ardaitheoirí', 'Suíocháin in áirithe san halla'],
      openingHours: '10:00 – 17:00, gach lá',
      calmHours: 'I rith na seachtaine, ag am oscailte',
    },
  },
  'Musée du Louvre': {
    en: {
      description: 'The world’s largest museum, fully wheelchair accessible thanks to its lifts and wheelchair loans.',
      accessibilityFeatures: ['Priority access at the Pyramid', 'Wheelchair loan', 'Tours in French Sign Language', 'Lifts'],
      openingHours: '9:00 – 18:00, closed Tuesdays',
      calmHours: 'Weekdays, at opening time',
    },
    ga: {
      description:
        'An músaem is mó ar domhan, inrochtana go hiomlán i gcathaoir rothaí a bhuíochas dá ardaitheoirí agus do chathaoireacha rothaí ar iasacht.',
      accessibilityFeatures: [
        'Rochtain tosaíochta ag an bPirimid',
        'Cathaoireacha rothaí ar iasacht',
        'Turais i dTeanga Chomharthaíochta na Fraince',
        'Ardaitheoirí',
      ],
      openingHours: '9:00 – 18:00, dúnta Dé Máirt',
      calmHours: 'I rith na seachtaine, ag am oscailte',
    },
  },
  "Musée d'Orsay": {
    en: {
      description: 'Impressionist masterpieces in a former railway station, with adapted tours and descriptive audio guides.',
      accessibilityFeatures: ['Priority entrance C', 'Audio description', 'Hearing loops'],
      openingHours: '9:30 – 18:00, closed Mondays',
      calmHours: 'Weekdays, at opening time',
    },
    ga: {
      description:
        'Sárshaothair Impriseanacha i seanstáisiún traenach, le turais oiriúnaithe agus treoracha fuaime tuairisciúla.',
      accessibilityFeatures: ['Bealach isteach tosaíochta C', 'Closchur', 'Lúba éisteachta'],
      openingHours: '9:30 – 18:00, dúnta Dé Luain',
      calmHours: 'I rith na seachtaine, ag am oscailte',
    },
  },
  'Jardin des Tuileries': {
    en: {
      description: 'Large formal French garden with wide, level paths, ideal for a quiet stroll.',
      accessibilityFeatures: ['Level paths', 'Accessible toilets', 'Plenty of benches'],
      openingHours: '7:00 – 21:00',
      quietSpace: 'shaded side paths along rue de Rivoli',
      calmHours: 'Early morning',
    },
    ga: {
      description: 'Gairdín mór foirmiúil Francach le cosáin leathana réidhe, an-oiriúnach do shiúlóid chiúin.',
      accessibilityFeatures: ['Cosáin réidhe', 'Leithris inrochtana', 'Go leor binsí'],
      openingHours: '7:00 – 21:00',
      quietSpace: 'cosáin taoibh faoi scáth, cois rue de Rivoli',
      calmHours: 'Go luath ar maidin',
    },
  },
  'Jardin du Luxembourg': {
    en: {
      description: 'Iconic park with ponds and free-to-use chairs, with step-free access through several entrances.',
      accessibilityFeatures: ['Step-free entrances', 'Accessible toilets', 'Firm, even paths'],
      openingHours: '7:30 – sunset',
      quietSpace: 'free chairs along the side paths',
      calmHours: 'Early morning, weekdays',
    },
    ga: {
      description: 'Páirc cháiliúil le linnte agus cathaoireacha saor in aisce, le rochtain gan chéimeanna trí roinnt bealaí isteach.',
      accessibilityFeatures: ['Bealaí isteach gan chéimeanna', 'Leithris inrochtana', 'Cosáin chrua réidhe'],
      openingHours: '7:30 – luí na gréine',
      quietSpace: 'cathaoireacha saor in aisce feadh na gcosán taoibh',
      calmHours: 'Go luath ar maidin, i rith na seachtaine',
    },
  },
  'Musée du quai Branly – Jacques Chirac': {
    en: {
      description: 'Arts of Africa, Asia, Oceania and the Americas, with a central ramp serving the whole museum.',
      accessibilityFeatures: ['Access ramp', 'Tactile trail', 'Wheelchair loan'],
      openingHours: '10:30 – 19:00, closed Mondays',
      quietSpace: 'the museum garden',
      calmHours: 'Weekdays, late morning',
    },
    ga: {
      description: 'Ealaín na hAfraice, na hÁise, na hAigéine agus Mheiriceá, le fána lárnach a fhreastalaíonn ar an músaem ar fad.',
      accessibilityFeatures: ['Fána rochtana', 'Cosán tadhlach', 'Cathaoireacha rothaí ar iasacht'],
      openingHours: '10:30 – 19:00, dúnta Dé Luain',
      quietSpace: 'gairdín an mhúsaeim',
      calmHours: 'I rith na seachtaine, déanach ar maidin',
    },
  },
  'Philharmonie de Paris': {
    en: {
      description: 'Concerts in a spectacular hall, with wheelchair spaces and hearing loops.',
      accessibilityFeatures: ['Wheelchair spaces', 'Hearing loops', 'Concerts in sign language'],
      openingHours: 'Depends on the programme',
      calmHours: 'Outside concert evenings',
    },
    ga: {
      description: 'Ceolchoirmeacha i halla iontach, le spásanna do chathaoireacha rothaí agus lúba éisteachta.',
      accessibilityFeatures: ['Spásanna do chathaoireacha rothaí', 'Lúba éisteachta', 'Ceolchoirmeacha i dteanga chomharthaíochta'],
      openingHours: 'Ag brath ar an gclár',
      calmHours: 'Taobh amuigh d’oícheanta ceolchoirme',
    },
  },
  'Galeries Lafayette Haussmann': {
    en: {
      description: 'Historic department store with its famous dome and a free panoramic terrace reached by lift.',
      accessibilityFeatures: ['Lifts', 'Accessible toilets', 'Accessible terrace'],
      openingHours: '10:00 – 20:30',
      quietSpace: 'panoramic terrace (outside busy times)',
      calmHours: 'Weekdays, at opening time',
    },
    ga: {
      description: 'Siopa ilranna stairiúil lena chruinneachán cáiliúil agus ardán lánléargais saor in aisce a shroichtear le hardaitheoir.',
      accessibilityFeatures: ['Ardaitheoirí', 'Leithris inrochtana', 'Ardán inrochtana'],
      openingHours: '10:00 – 20:30',
      quietSpace: 'ardán lánléargais (taobh amuigh d’amanna gnóthacha)',
      calmHours: 'I rith na seachtaine, ag am oscailte',
    },
  },
  'Cité des sciences et de l’industrie': {
    en: {
      description: 'Interactive exhibitions for the whole family, in a step-free building with lifts throughout.',
      accessibilityFeatures: ['Step-free access', 'Wheelchair loan', 'Adapted tours'],
      openingHours: '9:30 – 18:00, closed Mondays',
      calmHours: 'Weekdays, outside school holidays',
    },
    ga: {
      description: 'Taispeántais idirghníomhacha don teaghlach ar fad, i bhfoirgneamh gan chéimeanna le hardaitheoirí ar fud na háite.',
      accessibilityFeatures: ['Rochtain gan chéimeanna', 'Cathaoireacha rothaí ar iasacht', 'Turais oiriúnaithe'],
      openingHours: '9:30 – 18:00, dúnta Dé Luain',
      calmHours: 'I rith na seachtaine, taobh amuigh de laethanta saoire scoile',
    },
  },
};

/** Returns the activity with its texts in `lang` (French data is returned unchanged). */
export function localizeActivity(activity, lang) {
  const t = MOCK_TRANSLATIONS[activity.name]?.[lang];
  if (!t) return activity;
  const { quietSpace = activity.sensory.quietSpace, calmHours = activity.sensory.calmHours, ...fields } = t;
  return {
    ...activity,
    ...fields,
    // Empty quiet spaces stay empty in every language.
    sensory: { ...activity.sensory, quietSpace: activity.sensory.quietSpace ? quietSpace : '', calmHours },
  };
}
