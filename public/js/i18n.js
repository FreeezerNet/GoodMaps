/**
 * Interface translations: French (original), English, Irish (Gaeilge).
 * Static HTML uses data-i18n (text), data-i18n-aria (aria-label) and
 * data-i18n-placeholder; dynamic strings go through t().
 */

const LANG_KEY = 'goodmaps.lang.v1';
export const LANGS = ['fr', 'en', 'ga'];
const LOCALES = { fr: 'fr-FR', en: 'en-IE', ga: 'ga-IE' };

const STRINGS = {
  fr: {
    'meta.description': 'Good Maps : suggestions d’activités adaptées à vos besoins d’accessibilité.',
    tagline: 'Suggestions d’activités adaptées',
    'aria.loading': 'Chargement',
    'aria.prefs': 'Modifier mes préférences',
    'aria.about': 'À propos de Good Maps',
    'aria.map': 'Carte des activités',
    'aria.prev': 'Activité précédente',
    'aria.next': 'Activité suivante',
    'aria.accessibility': 'Accessibilité',
    'aria.sensory': 'Ambiance sensorielle',
    'aria.close': 'Fermer',
    'aria.closeRoute': 'Fermer le parcours',
    'btn.suggest': 'Obtenir des suggestions',
    'btn.more': 'Nouvelles suggestions',
    'btn.searching': 'Recherche en cours…',
    'card.book': 'Réservez en ligne',
    'card.call': 'Appelez maintenant',
    'card.hours': (h) => `Horaires : ${h}`,
    'route.startAt': 'Départ à',
    'route.plan': 'Planifier un parcours apaisé',
    'route.title': 'Votre parcours apaisé',
    'route.energy': 'Énergie sensorielle en fin de parcours',
    'route.stops': (n) => `${n} étape${n > 1 ? 's' : ''}`,
    'route.breaks': (n) => `${n} pause${n > 1 ? 's' : ''}`,
    'route.peak': (l) => `intensité max : ${l}`,
    'route.walk': (t, d, to) => `${t} de trajet (${d}) vers ${to}`,
    'route.break': (m) => `Pause au calme · ${m} min`,
    'route.breakEnergy': (e) => `Énergie après la pause : ${e} %`,
    'route.visitEnergy': (a, b) => `Énergie : ${a} % → ${b} %`,
    'route.skipped': (n, r) => `Non inclus : ${n} — ${r}`,
    percent: (n) => `${n} %`,
    disclaimer: 'L’IA peut faire des erreurs. Envisagez de vérifier les informations importantes.',
    'form.title': 'Bienvenue !',
    'form.intro': 'Pour mieux personnaliser vos suggestions d’activités, merci de remplir ce formulaire.',
    'form.language': 'Langue',
    'form.city': 'Ville',
    'form.cityPlaceholder': 'Ex. Paris',
    'form.useLocation': 'Utiliser ma position actuelle',
    'form.accessibility': 'Besoins d’accessibilité',
    'form.sensory': 'Sensibilités sensorielles',
    'form.optional': '(facultatif)',
    'form.sensoryHint': 'Pour des parcours plus calmes et prévisibles.',
    'form.interests': 'Centres d’intérêt',
    'form.company': 'Avec qui ?',
    'form.budget': 'Budget',
    'form.duration': 'Temps disponible',
    'form.submit': 'Passer à la carte',
    'form.errCity': 'Indiquez une ville.',
    'form.errAccessibility': 'Choisissez au moins un besoin d’accessibilité.',
    'form.errInterests': 'Choisissez au moins un centre d’intérêt.',
    'info.p1': 'Good Maps vous propose des activités adaptées à vos besoins d’accessibilité, vos envies et votre budget, grâce à l’intelligence artificielle.',
    'info.p2': 'Les suggestions sont générées automatiquement : vérifiez toujours les horaires et l’accessibilité auprès du lieu avant de vous déplacer.',
    'info.osm': 'Carte © contributeurs OpenStreetMap.',
    'info.reset': 'Effacer mes préférences enregistrées',
    'info.modeAi': 'Suggestions générées par Claude (Anthropic).',
    'info.modeDemo': 'Mode démo : données d’exemple hors-ligne.',
    'status.loading': 'L’IA prépare des activités adaptées pour vous…',
    'status.none': 'Aucune activité trouvée. Essayez d’élargir vos critères.',
    'status.demo': (c) => `Mode démo : exemples à ${c} (ajoutez une clé API pour des suggestions IA).`,
    'status.cleared': 'Préférences effacées.',
    'status.planning': 'Préparation d’un parcours calme et prévisible…',
    'status.langChanged': 'Langue changée : demandez de nouvelles suggestions pour traduire les lieux.',
    'sensory.noise': 'Bruit',
    'sensory.crowd': 'Affluence',
    'sensory.light': 'Lumière',
    'sensory.smell': 'Odeurs',
    'level.faible': 'faible',
    'level.modere': 'modéré',
    'level.eleve': 'élevé',
    'map.pause': 'Pause au calme',
    'map.me': 'Ma position',
    'net.down': 'Connexion au serveur impossible. Vérifiez votre réseau.',
    'net.error': (s) => `Erreur ${s}`,
  },
  en: {
    'meta.description': 'Good Maps: activity suggestions suited to your accessibility needs.',
    tagline: 'Accessible activity suggestions',
    'aria.loading': 'Loading',
    'aria.prefs': 'Edit my preferences',
    'aria.about': 'About Good Maps',
    'aria.map': 'Activity map',
    'aria.prev': 'Previous activity',
    'aria.next': 'Next activity',
    'aria.accessibility': 'Accessibility',
    'aria.sensory': 'Sensory environment',
    'aria.close': 'Close',
    'aria.closeRoute': 'Close the route',
    'btn.suggest': 'Get suggestions',
    'btn.more': 'New suggestions',
    'btn.searching': 'Searching…',
    'card.book': 'Book online',
    'card.call': 'Call now',
    'card.hours': (h) => `Opening hours: ${h}`,
    'route.startAt': 'Start at',
    'route.plan': 'Plan a calm route',
    'route.title': 'Your calm route',
    'route.energy': 'Sensory energy at the end of the route',
    'route.stops': (n) => `${n} stop${n > 1 ? 's' : ''}`,
    'route.breaks': (n) => `${n} break${n > 1 ? 's' : ''}`,
    'route.peak': (l) => `peak intensity: ${l}`,
    'route.walk': (t, d, to) => `${t} journey (${d}) to ${to}`,
    'route.break': (m) => `Quiet break · ${m} min`,
    'route.breakEnergy': (e) => `Energy after the break: ${e}%`,
    'route.visitEnergy': (a, b) => `Energy: ${a}% → ${b}%`,
    'route.skipped': (n, r) => `Not included: ${n} — ${r}`,
    percent: (n) => `${n}%`,
    disclaimer: 'AI can make mistakes. Consider checking important information.',
    'form.title': 'Welcome!',
    'form.intro': 'To tailor your activity suggestions, please fill in this form.',
    'form.language': 'Language',
    'form.city': 'City',
    'form.cityPlaceholder': 'e.g. Paris',
    'form.useLocation': 'Use my current location',
    'form.accessibility': 'Accessibility needs',
    'form.sensory': 'Sensory sensitivities',
    'form.optional': '(optional)',
    'form.sensoryHint': 'For calmer, more predictable routes.',
    'form.interests': 'Interests',
    'form.company': 'Who with?',
    'form.budget': 'Budget',
    'form.duration': 'Time available',
    'form.submit': 'Go to the map',
    'form.errCity': 'Enter a city.',
    'form.errAccessibility': 'Choose at least one accessibility need.',
    'form.errInterests': 'Choose at least one interest.',
    'info.p1': 'Good Maps suggests activities suited to your accessibility needs, interests and budget, using artificial intelligence.',
    'info.p2': 'Suggestions are generated automatically: always check opening hours and accessibility with the venue before you go.',
    'info.osm': 'Map © OpenStreetMap contributors.',
    'info.reset': 'Clear my saved preferences',
    'info.modeAi': 'Suggestions generated by Claude (Anthropic).',
    'info.modeDemo': 'Demo mode: offline sample data.',
    'status.loading': 'The AI is preparing suitable activities for you…',
    'status.none': 'No activities found. Try widening your criteria.',
    'status.demo': (c) => `Demo mode: examples in ${c} (add an API key for AI suggestions).`,
    'status.cleared': 'Preferences cleared.',
    'status.planning': 'Preparing a calm, predictable route…',
    'status.langChanged': 'Language changed: ask for new suggestions to translate the places.',
    'sensory.noise': 'Noise',
    'sensory.crowd': 'Crowds',
    'sensory.light': 'Light',
    'sensory.smell': 'Smells',
    'level.faible': 'low',
    'level.modere': 'moderate',
    'level.eleve': 'high',
    'map.pause': 'Quiet break',
    'map.me': 'My location',
    'net.down': 'Cannot reach the server. Check your connection.',
    'net.error': (s) => `Error ${s}`,
  },
  ga: {
    'meta.description': 'Good Maps: moltaí gníomhaíochta a oireann do do riachtanais inrochtaineachta.',
    tagline: 'Moltaí gníomhaíochta inrochtana',
    'aria.loading': 'Ag lódáil',
    'aria.prefs': 'Athraigh mo roghanna',
    'aria.about': 'Maidir le Good Maps',
    'aria.map': 'Léarscáil na ngníomhaíochtaí',
    'aria.prev': 'An ghníomhaíocht roimhe seo',
    'aria.next': 'An chéad ghníomhaíocht eile',
    'aria.accessibility': 'Inrochtaineacht',
    'aria.sensory': 'Timpeallacht chéadfach',
    'aria.close': 'Dún',
    'aria.closeRoute': 'Dún an bealach',
    'btn.suggest': 'Faigh moltaí',
    'btn.more': 'Moltaí nua',
    'btn.searching': 'Ag cuardach…',
    'card.book': 'Cuir in áirithe ar líne',
    'card.call': 'Glaoigh anois',
    'card.hours': (h) => `Uaireanta oscailte: ${h}`,
    'route.startAt': 'Tosaigh ag',
    'route.plan': 'Pleanáil bealach ciúin',
    'route.title': 'Do bhealach ciúin',
    'route.energy': 'Fuinneamh céadfach ag deireadh an bhealaigh',
    'route.stops': (n) => `Stadanna: ${n}`,
    'route.breaks': (n) => `Sosanna: ${n}`,
    'route.peak': (l) => `buaicdhéine: ${l}`,
    'route.walk': (t, d, to) => `${t} ar an mbealach (${d}) go ${to}`,
    'route.break': (m) => `Sos ciúin · ${m} nóim.`,
    'route.breakEnergy': (e) => `Fuinneamh tar éis an tsosa: ${e}%`,
    'route.visitEnergy': (a, b) => `Fuinneamh: ${a}% → ${b}%`,
    'route.skipped': (n, r) => `Níl san áireamh: ${n} — ${r}`,
    percent: (n) => `${n}%`,
    disclaimer: 'Is féidir le hIS botúin a dhéanamh. Smaoinigh ar eolas tábhachtach a sheiceáil.',
    'form.title': 'Fáilte!',
    'form.intro': 'Chun do mholtaí gníomhaíochta a chur in oiriúint duit, líon isteach an fhoirm seo, le do thoil.',
    'form.language': 'Teanga',
    'form.city': 'Cathair',
    'form.cityPlaceholder': 'm.sh. Páras',
    'form.useLocation': 'Úsáid mo shuíomh reatha',
    'form.accessibility': 'Riachtanais inrochtaineachta',
    'form.sensory': 'Íogaireachtaí céadfacha',
    'form.optional': '(roghnach)',
    'form.sensoryHint': 'Le haghaidh bealaí níos ciúine agus níos intuartha.',
    'form.interests': 'Spéiseanna',
    'form.company': 'Cé leis?',
    'form.budget': 'Buiséad',
    'form.duration': 'Am ar fáil',
    'form.submit': 'Ar aghaidh chuig an léarscáil',
    'form.errCity': 'Cuir isteach cathair.',
    'form.errAccessibility': 'Roghnaigh riachtanas inrochtaineachta amháin ar a laghad.',
    'form.errInterests': 'Roghnaigh spéis amháin ar a laghad.',
    'info.p1': 'Molann Good Maps gníomhaíochtaí a oireann do do riachtanais inrochtaineachta, do spéiseanna agus do bhuiséad, le cabhair ó intleacht shaorga.',
    'info.p2': 'Gintear na moltaí go huathoibríoch: seiceáil na huaireanta oscailte agus an inrochtaineacht leis an ionad i gcónaí sula dtéann tú ann.',
    'info.osm': 'Léarscáil © rannpháirtithe OpenStreetMap.',
    'info.reset': 'Glan mo roghanna sábháilte',
    'info.modeAi': 'Moltaí ginte ag Claude (Anthropic).',
    'info.modeDemo': 'Mód taispeána: sonraí samplacha as líne.',
    'status.loading': 'Tá an IS ag ullmhú gníomhaíochtaí oiriúnacha duit…',
    'status.none': 'Níor aimsíodh aon ghníomhaíocht. Bain triail as do chritéir a leathnú.',
    'status.demo': (c) => `Mód taispeána: samplaí don chathair ${c} (cuir eochair API leis le haghaidh moltaí IS).`,
    'status.cleared': 'Glanadh na roghanna.',
    'status.planning': 'Bealach ciúin intuartha á ullmhú…',
    'status.langChanged': 'Athraíodh an teanga: iarr moltaí nua chun na háiteanna a aistriú.',
    'sensory.noise': 'Torann',
    'sensory.crowd': 'Sluaite',
    'sensory.light': 'Solas',
    'sensory.smell': 'Bolaithe',
    'level.faible': 'íseal',
    'level.modere': 'measartha',
    'level.eleve': 'ard',
    'map.pause': 'Sos ciúin',
    'map.me': 'Mo shuíomh',
    'net.down': 'Ní féidir teacht ar an bhfreastalaí. Seiceáil do cheangal.',
    'net.error': (s) => `Earráid ${s}`,
  },
};

function detectLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (LANGS.includes(saved)) return saved;
  } catch {
    /* storage blocked */
  }
  const browser = (navigator.language || '').slice(0, 2).toLowerCase();
  if (browser === 'ga') return 'ga';
  if (browser === 'fr') return 'fr';
  return 'en';
}

let current = detectLang();

export const getLang = () => current;
export const locale = () => LOCALES[current];

export function setLang(lang) {
  if (!LANGS.includes(lang)) return;
  current = lang;
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* storage blocked */
  }
}

/** Translated string; functions receive the extra arguments. Falls back to French, then the key. */
export function t(key, ...args) {
  const entry = STRINGS[current][key] ?? STRINGS.fr[key] ?? key;
  return typeof entry === 'function' ? entry(...args) : entry;
}

/** Applies the current language to every tagged element in the page. */
export function applyStatic(root = document) {
  document.documentElement.lang = current;
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
  });
}
