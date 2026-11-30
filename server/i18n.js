/**
 * Server-side translations: French (original), English and Irish (Gaeilge).
 * Option *keys* never change between languages; only their labels do.
 */

export const LANGS = ['fr', 'en', 'ga'];
export const DEFAULT_LANG = 'fr';

/** Name of each language, in French, for the Claude prompt. */
export const LANG_NAMES_FR = { fr: 'français', en: 'anglais', ga: 'irlandais (Gaeilge)' };

export const pickLang = (value) => (LANGS.includes(value) ? value : DEFAULT_LANG);

/* ------------------------------------------------------------ form options */

export const OPTION_LABELS = {
  fr: {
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
    sensory: {
      bruit: 'Bruit',
      foule: 'Foule',
      lumiere: 'Lumières vives',
      odeurs: 'Odeurs fortes',
      motifs: 'Motifs chargés',
      desordre: 'Encombrement visuel',
      couleurs: 'Couleurs vives',
      imprevus: 'Besoin de prévisibilité',
    },
    company: { seul: 'Seul(e)', couple: 'En couple', famille: 'En famille', amis: 'Entre amis' },
    budget: {
      gratuit: 'Gratuit',
      petit: 'Petit budget (< 20 €)',
      moyen: 'Moyen (20 – 50 €)',
      eleve: 'Pas de limite',
    },
    duration: { '1h': 'Environ 1 heure', demi_journee: 'Une demi-journée', journee: 'Une journée' },
  },
  en: {
    accessibility: {
      fauteuil: 'Wheelchair',
      mobilite_reduite: 'Reduced mobility (difficulty walking)',
      malvoyant: 'Visual impairment',
      malentendant: 'Hearing impairment',
      cognitif: 'Cognitive / intellectual disability',
      poussette: 'Pushchair / young children',
      sensoriel: 'Sensory sensitivity (autism, ADHD…)',
      aucun: 'No particular needs',
    },
    interests: {
      culture: 'Culture & museums',
      nature: 'Nature & parks',
      gastronomie: 'Food & drink',
      spectacles: 'Shows & music',
      sport: 'Sport & leisure',
      shopping: 'Shopping',
      patrimoine: 'Heritage & architecture',
      detente: 'Relaxation & wellbeing',
    },
    sensory: {
      bruit: 'Noise',
      foule: 'Crowds',
      lumiere: 'Bright lights',
      odeurs: 'Strong smells',
      motifs: 'Busy patterns',
      desordre: 'Visual clutter',
      couleurs: 'Bright colours',
      imprevus: 'Need for predictability',
    },
    company: { seul: 'On my own', couple: 'As a couple', famille: 'With family', amis: 'With friends' },
    budget: {
      gratuit: 'Free',
      petit: 'Small budget (< €20)',
      moyen: 'Medium (€20 – 50)',
      eleve: 'No limit',
    },
    duration: { '1h': 'About 1 hour', demi_journee: 'Half a day', journee: 'A full day' },
  },
  ga: {
    accessibility: {
      fauteuil: 'Cathaoir rothaí',
      mobilite_reduite: 'Soghluaisteacht laghdaithe (deacracht siúil)',
      malvoyant: 'Lagú radhairc',
      malentendant: 'Lagú éisteachta',
      cognitif: 'Míchumas cognaíoch / intleachta',
      poussette: 'Bugaí / leanaí óga',
      sensoriel: 'Íogaireacht chéadfach (uathachas, ADHD…)',
      aucun: 'Gan riachtanais ar leith',
    },
    interests: {
      culture: 'Cultúr & músaeim',
      nature: 'Nádúr & páirceanna',
      gastronomie: 'Bia & deoch',
      spectacles: 'Seónna & ceol',
      sport: 'Spórt & fóillíocht',
      shopping: 'Siopadóireacht',
      patrimoine: 'Oidhreacht & ailtireacht',
      detente: 'Scíth & folláine',
    },
    sensory: {
      bruit: 'Torann',
      foule: 'Sluaite',
      lumiere: 'Soilse geala',
      odeurs: 'Bolaithe láidre',
      motifs: 'Patrúin ghnóthacha',
      desordre: 'Trangláil amhairc',
      couleurs: 'Dathanna geala',
      imprevus: 'Gá le hintuarthacht',
    },
    company: { seul: 'I m’aonar', couple: 'Mar lánúin', famille: 'Leis an teaghlach', amis: 'Le cairde' },
    budget: {
      gratuit: 'Saor in aisce',
      petit: 'Buiséad beag (< €20)',
      moyen: 'Meánbhuiséad (€20 – 50)',
      eleve: 'Gan teorainn',
    },
    duration: { '1h': 'Thart ar uair an chloig', demi_journee: 'Leath lae', journee: 'Lá iomlán' },
  },
};

/* ------------------------------------------------------- sensory planner */

export const PLANNER_TEXT = {
  fr: {
    levels: { calm: 'calme', moderate: 'modéré', intense: 'intense' },
    noiseSensitive: 'Lieu bruyant : prévoyez un casque anti-bruit ou des bouchons.',
    noise: 'Lieu souvent bruyant.',
    crowdWithHours: (h) => `Forte affluence : moment le plus calme conseillé — ${h}.`,
    crowd: 'Forte affluence : évitez si possible les week-ends et le milieu d’après-midi.',
    calmHours: (h) => `Moment le plus calme : ${h}.`,
    lightSensitive: 'Lumières vives : lunettes teintées ou casquette conseillées.',
    light: 'Éclairage vif.',
    smell: 'Odeurs fortes possibles (cuisine, parfums).',
    quietSpace: (q) => `Espace calme sur place : ${q}.`,
    predictability: (m) => `Durée prévue : environ ${m} min. Repérez l’entrée, la sortie et les toilettes en arrivant.`,
    unknownProfile: 'Ambiance sensorielle non renseignée : renseignez-vous auprès du lieu.',
    breakQuietSpace: (q) => `Pause au calme avant de repartir : ${q}.`,
    breakCalmPlace: (prev, next) => `Prolongez la pause à « ${prev} », un lieu calme, avant de rejoindre « ${next} ».`,
    breakGeneric: (next) => `Pause au calme avant « ${next} » : un banc, une rue moins passante ou un café tranquille.`,
    startFromPosition: 'Départ de votre position',
    startOfRoute: 'Début du parcours',
    skippedReason: 'Ne tient pas dans le temps disponible sans fatigue excessive.',
    tooLong: 'Cette activité dépasse à elle seule le temps disponible : prévoyez une visite écourtée.',
    atRisk: (n) => `« ${n} » risque d’être éprouvant : écourtez la visite ou faites une pause dès que besoin.`,
    lowEnergy: 'Journée chargée : gardez une solution pour rentrer plus tôt (taxi, transport calme).',
    uncertain: 'Certaines ambiances sensorielles ne sont pas renseignées.',
    disclaimer: 'Distances estimées à vol d’oiseau (×1,3) et ambiances sensorielles indicatives : vérifiez auprès des lieux.',
    disclaimerQuiet:
      'Itinéraires à pied openrouteservice privilégiant les rues calmes et vertes ; ambiances sensorielles indicatives : vérifiez auprès des lieux.',
    disclaimerWheelchair:
      'Itinéraires fauteuil roulant openrouteservice (pentes jusqu’à 6 %, bordures jusqu’à 6 cm, d’après OpenStreetMap) ; ambiances sensorielles indicatives : vérifiez auprès des lieux.',
    routingFailed: 'Itinéraires réels indisponibles pour le moment : distances estimées à vol d’oiseau.',
    routingPartial: 'Certains trajets n’ont pas pu être calculés sur les rues : ils sont estimés.',
  },
  en: {
    levels: { calm: 'calm', moderate: 'moderate', intense: 'intense' },
    noiseSensitive: 'Noisy place: bring ear defenders or earplugs.',
    noise: 'Often noisy.',
    crowdWithHours: (h) => `Busy place: calmest time — ${h}.`,
    crowd: 'Busy place: avoid weekends and mid-afternoon if you can.',
    calmHours: (h) => `Calmest time: ${h}.`,
    lightSensitive: 'Bright lighting: tinted glasses or a cap are recommended.',
    light: 'Bright lighting.',
    smell: 'Strong smells possible (cooking, perfume).',
    quietSpace: (q) => `Quiet space on site: ${q}.`,
    predictability: (m) => `Planned time: about ${m} min. Find the entrance, exit and toilets when you arrive.`,
    unknownProfile: 'Sensory environment unknown: check with the venue.',
    breakQuietSpace: (q) => `Take a quiet break before moving on: ${q}.`,
    breakCalmPlace: (prev, next) => `Stay a little longer at “${prev}”, a calm place, before heading to “${next}”.`,
    breakGeneric: (next) => `Quiet break before “${next}”: a bench, a quieter street or a calm café.`,
    startFromPosition: 'Start from your location',
    startOfRoute: 'Start of the route',
    skippedReason: 'Does not fit in the time available without too much fatigue.',
    tooLong: 'This activity alone is longer than the time available: plan a shorter visit.',
    atRisk: (n) => `“${n}” may be draining: shorten the visit or take a break whenever you need.`,
    lowEnergy: 'Busy day: keep a way to get home early (taxi, quiet transport).',
    uncertain: 'Some sensory environments are not known.',
    disclaimer: 'Distances are straight-line estimates (×1.3) and sensory levels are indicative: check with each venue.',
    disclaimerQuiet:
      'Walking routes from openrouteservice, favouring quiet and green streets; sensory levels are indicative: check with each venue.',
    disclaimerWheelchair:
      'Wheelchair routes from openrouteservice (slopes up to 6%, kerbs up to 6 cm, based on OpenStreetMap data); sensory levels are indicative: check with each venue.',
    routingFailed: 'Street routes are unavailable right now: distances are straight-line estimates.',
    routingPartial: 'Some legs could not be routed on streets, so they are estimated.',
  },
  ga: {
    levels: { calm: 'ciúin', moderate: 'measartha', intense: 'dian' },
    noiseSensitive: 'Áit ghlórach: tabhair cosantóirí cluas nó stopalláin chluas leat.',
    noise: 'Is minic torann ann.',
    crowdWithHours: (h) => `Áit phlódaithe: an t-am is ciúine — ${h}.`,
    crowd: 'Áit phlódaithe: seachain an deireadh seachtaine agus lár an tráthnóna más féidir.',
    calmHours: (h) => `An t-am is ciúine: ${h}.`,
    lightSensitive: 'Soilse geala: moltar spéaclaí daite nó caipín.',
    light: 'Soilsiú geal.',
    smell: 'D’fhéadfadh bolaithe láidre a bheith ann (cócaireacht, cumhrán).',
    quietSpace: (q) => `Spás ciúin ar an láthair: ${q}.`,
    predictability: (m) =>
      `Am pleanáilte: thart ar ${m} nóiméad. Aimsigh an bealach isteach, an bealach amach agus na leithris nuair a shroicheann tú an áit.`,
    unknownProfile: 'Níl eolas ar an timpeallacht chéadfach: déan seiceáil leis an ionad.',
    breakQuietSpace: (q) => `Tóg sos ciúin sula mbogann tú ar aghaidh: ${q}.`,
    breakCalmPlace: (prev, next) => `Fan beagán níos faide ag “${prev}”, áit chiúin, sula dtéann tú go “${next}”.`,
    breakGeneric: (next) => `Sos ciúin roimh “${next}”: binse, sráid níos ciúine nó caifé ciúin.`,
    startFromPosition: 'Tosú ó do shuíomh',
    startOfRoute: 'Tús an bhealaigh',
    skippedReason: 'Ní fheileann sé san am atá ar fáil gan an iomarca tuirse.',
    tooLong: 'Tá an ghníomhaíocht seo féin níos faide ná an t-am atá ar fáil: pleanáil cuairt níos giorra.',
    atRisk: (n) => `D’fhéadfadh “${n}” a bheith tuirsiúil: giorraigh an chuairt nó tóg sos nuair is gá.`,
    lowEnergy: 'Lá gnóthach: bíodh bealach agat le dul abhaile go luath (tacsaí, iompar ciúin).',
    uncertain: 'Níl eolas ar roinnt timpeallachtaí céadfacha.',
    disclaimer:
      'Meastacháin i líne dhíreach (×1.3) iad na faid agus níl sna leibhéil chéadfacha ach treoir: déan seiceáil le gach ionad.',
    disclaimerQuiet:
      'Bealaí siúil ó openrouteservice, a thugann tosaíocht do shráideanna ciúine agus glasa; níl sna leibhéil chéadfacha ach treoir: déan seiceáil le gach ionad.',
    disclaimerWheelchair:
      'Bealaí cathaoir rothaí ó openrouteservice (fánaí suas le 6%, colbhaí suas le 6 cm, bunaithe ar shonraí OpenStreetMap); níl sna leibhéil chéadfacha ach treoir: déan seiceáil le gach ionad.',
    routingFailed: 'Níl bealaí sráide ar fáil faoi láthair: meastacháin i líne dhíreach iad na faid.',
    routingPartial: 'Níorbh fhéidir bealach sráide a fháil do roinnt cosanna, mar sin is meastacháin iad.',
  },
};

/* ----------------------------------------------------------- API errors */

const ERRORS = {
  fr: {
    invalid: 'Formulaire invalide.',
    rateLimit: 'Trop de demandes, réessayez dans une minute.',
    auth: 'Clé API Anthropic invalide côté serveur.',
    busy: 'Le service d’IA est saturé, réessayez dans un instant.',
    unreachable: 'Impossible de joindre le service d’IA.',
    api: (s) => `Erreur du service d’IA (${s}).`,
    refusal: 'L’IA n’a pas pu répondre à cette demande.',
    incomplete: 'Réponse de l’IA incomplète, réessayez.',
  },
  en: {
    invalid: 'Invalid form.',
    rateLimit: 'Too many requests, please try again in a minute.',
    auth: 'Invalid Anthropic API key on the server.',
    busy: 'The AI service is busy, please try again shortly.',
    unreachable: 'Cannot reach the AI service.',
    api: (s) => `AI service error (${s}).`,
    refusal: 'The AI could not answer this request.',
    incomplete: 'Incomplete AI response, please try again.',
  },
  ga: {
    invalid: 'Foirm neamhbhailí.',
    rateLimit: 'An iomarca iarratas, bain triail eile as i gceann nóiméid.',
    auth: 'Eochair API Anthropic neamhbhailí ar an bhfreastalaí.',
    busy: 'Tá an tseirbhís IS gnóthach, bain triail eile as ar ball.',
    unreachable: 'Ní féidir teacht ar an tseirbhís IS.',
    api: (s) => `Earráid sa tseirbhís IS (${s}).`,
    refusal: 'Níor fhéad an IS an t-iarratas seo a fhreagairt.',
    incomplete: 'Freagra neamhiomlán ón IS, bain triail eile as.',
  },
};

/** Translated API error message. */
export function errorText(lang, key, ...args) {
  const entry = ERRORS[pickLang(lang)][key] ?? ERRORS[DEFAULT_LANG][key];
  return typeof entry === 'function' ? entry(...args) : entry;
}
