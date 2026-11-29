/**
 * Room-scan texts in French, English and Irish (Gaeilge).
 * English wording follows the original Sensory-Safe Scanner where possible.
 */
import { pickLang } from '../../i18n.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const TEXT = {
  fr: {
    factors: { lighting: 'Éclairage', clutter: 'Encombrement', crowds: 'Foule', patterns: 'Motifs', color: 'Couleurs' },
    labels: { calm: 'Calme', okay: 'Correct', tough: 'Difficile' },
    positions: {
      'upper-left': 'en haut à gauche',
      'upper-center': 'en haut',
      'upper-right': 'en haut à droite',
      left: 'à gauche',
      center: 'au centre',
      right: 'à droite',
      'lower-left': 'en bas à gauche',
      'lower-center': 'en bas',
      'lower-right': 'en bas à droite',
    },
    phrases: {
      lighting: () => 'lumières vives',
      clutter: () => 'encombrement visuel',
      crowds: (n) => (n ? `${n} personnes à proximité` : 'du monde à proximité'),
      patterns: () => 'motifs répétitifs',
      color: () => 'couleurs vives',
    },
    and: ' et ',
    notes: {
      'light.top': (n) =>
        n === 1 ? 'Une lumière vive en hauteur peut être agressive.' : `${n} lumières vives en hauteur peuvent être agressives.`,
      'light.topAndSide': (n, pos) =>
        `${n === 1 ? 'Une lumière vive' : `${n} lumières vives`} en hauteur et une fenêtre ou un reflet ${pos} peuvent être agressifs.`,
      'light.side': (pos) => `Une fenêtre ou un reflet lumineux ${pos} peut être agressif.`,
      'light.large': 'De grandes zones très lumineuses peuvent être agressives.',
      'light.dark': 'De grandes zones sombres peuvent fatiguer les yeux.',
      'light.soft': 'L’éclairage paraît doux et homogène.',
      'clutter.low': 'La scène paraît dégagée et ordonnée.',
      'clutter.mid': 'Quelques objets et détails ajoutent de l’agitation visuelle.',
      'clutter.high': 'Beaucoup de petits détails se disputent l’attention.',
      'clutter.objects': (n) => `Environ ${n} objets et de nombreux détails se disputent l’attention.`,
      'crowds.none': 'Personne n’est visible.',
      'crowds.one': 'Une personne est visible.',
      'crowds.some': (n) => `${n} personnes sont visibles.`,
      'crowds.many': (n) => `${n} personnes sont visibles : l’endroit peut sembler bondé.`,
      'patterns.none': 'Aucun motif répétitif marqué.',
      'patterns.at': (pos) => `Des lignes ou formes répétitives ${pos} peuvent être fatigantes à regarder.`,
      'patterns.many': (k) => `Des lignes ou formes répétitives dans ${k} zones peuvent être fatigantes à regarder.`,
      'patterns.named': (label, pos) => `${cap(label)} (${pos}) peut être fatigant à regarder.`,
      'color.low': 'Couleurs plutôt douces et peu contrastées.',
      'color.mid': 'Quelques couleurs vives ou contrastes marqués.',
      'color.high': 'Des couleurs très vives ou très contrastées peuvent sembler « bruyantes ».',
      'area.calmest': (pos) => `La partie la plus calme de la photo est ${pos}.`,
      'area.allCalm': 'Toute la pièce paraît calme : n’importe quelle place devrait convenir.',
      'area.slight': (pos) => `Pas de zone nettement plus calme, mais c’est un peu plus calme ${pos}.`,
      'summary.calm': 'Cette pièce paraît plutôt calme pour ce que vous avez choisi de vérifier.',
      'summary.mixed': 'Rien ne ressort fortement, mais plusieurs petites choses s’additionnent.',
      'summary.busy': (list) => `Cette pièce peut sembler chargée : ${list}.`,
      'fix.area': (pos) => `Installez-vous ${pos} de la pièce.`,
      'fix.light': 'Éloignez-vous des lumières vives, ou essayez une casquette ou des lunettes teintées.',
      'fix.patternsAt': (pos) => `Tournez votre siège dos à la zone à motifs (${pos}).`,
      'fix.patterns': 'Tournez votre siège dos aux surfaces à motifs.',
      'fix.crowds': 'Venez à un moment plus calme, ou asseyez-vous près d’un mur pour avoir moins de monde derrière vous.',
      'fix.clutter': 'Faites face à un mur uni pour limiter ce qui attire l’attention.',
      'fix.colorAt': (pos) => `Évitez de faire face à la zone très colorée (${pos}).`,
      'fix.color': 'Évitez de faire face aux couleurs très vives ou contrastées.',
      'fix.none': 'Aucun changement nécessaire : cette pièce convient à vos critères.',
      'warn.visionOff': 'Comptage des personnes désactivé (mode démo) : le critère Foule n’est pas évalué.',
      'warn.visionFailed': 'Le modèle de vision était indisponible : les personnes n’ont pas été comptées.',
      disclaimer: 'Le score de calme est une aide, pas un outil médical. Une photo ne montre ni le scintillement, ni le bruit, ni les odeurs.',
    },
    errors: {
      noImage: 'Aucune photo reçue.',
      notImage: 'Ce fichier n’est pas une image lisible.',
      tooSmall: 'Photo trop petite pour être analysée.',
      tooLarge: (mb) => `Photo trop lourde (max ${mb} Mo).`,
      badField: 'Paramètre invalide.',
      failed: 'Erreur pendant l’analyse de la photo.',
    },
  },
  en: {
    factors: { lighting: 'Lighting', clutter: 'Clutter', crowds: 'Crowds', patterns: 'Patterns', color: 'Colour' },
    labels: { calm: 'Calm', okay: 'Okay', tough: 'Tough' },
    positions: {
      'upper-left': 'in the upper left',
      'upper-center': 'at the top',
      'upper-right': 'in the upper right',
      left: 'on the left',
      center: 'in the centre',
      right: 'on the right',
      'lower-left': 'in the lower left',
      'lower-center': 'at the bottom',
      'lower-right': 'in the lower right',
    },
    phrases: {
      lighting: () => 'bright lights',
      clutter: () => 'visual clutter',
      crowds: (n) => (n ? `${n} people nearby` : 'people nearby'),
      patterns: () => 'repeating patterns',
      color: () => 'strong colours',
    },
    and: ' and ',
    notes: {
      'light.top': (n) =>
        n === 1 ? 'A bright light near the top may feel harsh.' : `${n} bright lights near the top may feel harsh.`,
      'light.topAndSide': (n, pos) =>
        `${n === 1 ? 'A bright light' : `${n} bright lights`} near the top and a bright window or reflection ${pos} may feel harsh.`,
      'light.side': (pos) => `A bright window or reflection ${pos} may feel harsh.`,
      'light.large': 'Large very bright areas in the photo may feel harsh.',
      'light.dark': 'Large dark areas may be tiring to look at.',
      'light.soft': 'Lighting looks soft and even.',
      'clutter.low': 'The scene looks clean and uncluttered.',
      'clutter.mid': 'Some objects and details add visual busyness.',
      'clutter.high': 'Lots of small details compete for attention.',
      'clutter.objects': (n) => `About ${n} objects and many small details compete for attention.`,
      'crowds.none': 'No people are visible.',
      'crowds.one': 'One person is visible.',
      'crowds.some': (n) => `${n} people are visible.`,
      'crowds.many': (n) => `${n} people are visible, so it may feel crowded.`,
      'patterns.none': 'No strong repeating patterns found.',
      'patterns.at': (pos) => `Repeating lines or shapes ${pos} may be visually demanding.`,
      'patterns.many': (k) => `Repeating lines or shapes in ${k} areas may be visually demanding.`,
      'patterns.named': (label, pos) => `The ${label} ${pos} may be visually demanding.`,
      'color.low': 'Colours are mostly muted and low contrast.',
      'color.mid': 'Some strong colours or sharp contrast are present.',
      'color.high': 'Very bright or high-contrast colours may feel loud.',
      'area.calmest': (pos) => `The calmest part of the photo is ${pos}.`,
      'area.allCalm': 'The whole room looks calm, so any spot should be fine.',
      'area.slight': (pos) => `No clearly calmer spot, but it is slightly quieter ${pos}.`,
      'summary.calm': 'This room looks fairly calm for the things you chose to check.',
      'summary.mixed': 'Nothing stands out strongly, but several small things add up.',
      'summary.busy': (list) => `This room may feel busy because of ${list}.`,
      'fix.area': (pos) => `Choose a spot ${pos} of the room.`,
      'fix.light': 'Sit away from the bright lights, or try a brimmed hat or tinted glasses.',
      'fix.patternsAt': (pos) => `Turn your seat away from the patterned area ${pos}.`,
      'fix.patterns': 'Turn your seat away from patterned surfaces.',
      'fix.crowds': 'Visit at a quieter time, or sit near an edge so fewer people are behind you.',
      'fix.clutter': 'Face a plain wall so fewer things compete for your attention.',
      'fix.colorAt': (pos) => `Avoid facing the brightly coloured area ${pos}.`,
      'fix.color': 'Avoid facing very bright or high-contrast colours.',
      'fix.none': 'No changes needed. This room looks fine for your triggers.',
      'warn.visionOff': 'People counting is off (demo mode), so the Crowds check is not included.',
      'warn.visionFailed': 'The vision model was unavailable, so people were not counted.',
      disclaimer: 'The Calm Score is an aid, not a medical tool. A single photo cannot show flicker, sound or smell.',
    },
    errors: {
      noImage: 'No photo received.',
      notImage: 'That file could not be read as an image.',
      tooSmall: 'That photo is too small to analyse. Try a larger one.',
      tooLarge: (mb) => `Photo is too large (max ${mb} MB).`,
      badField: 'Invalid parameter.',
      failed: 'Something went wrong while analysing the photo.',
    },
  },
  ga: {
    factors: { lighting: 'Soilsiú', clutter: 'Trangláil', crowds: 'Sluaite', patterns: 'Patrúin', color: 'Dathanna' },
    labels: { calm: 'Ciúin', okay: 'Measartha', tough: 'Deacair' },
    positions: {
      'upper-left': 'thuas ar chlé',
      'upper-center': 'thuas',
      'upper-right': 'thuas ar dheis',
      left: 'ar chlé',
      center: 'sa lár',
      right: 'ar dheis',
      'lower-left': 'thíos ar chlé',
      'lower-center': 'thíos',
      'lower-right': 'thíos ar dheis',
    },
    phrases: {
      lighting: () => 'soilse geala',
      clutter: () => 'trangláil amhairc',
      crowds: (n) => (n ? `daoine in aice láimhe (${n})` : 'daoine in aice láimhe'),
      patterns: () => 'patrúin athfhillteacha',
      color: () => 'dathanna láidre',
    },
    and: ' agus ',
    notes: {
      'light.top': (n) =>
        n === 1 ? 'Solas geal in airde: d’fhéadfadh sé a bheith géar.' : `Soilse geala in airde (${n}): d’fhéadfaidís a bheith géar.`,
      'light.topAndSide': (n, pos) =>
        `${n === 1 ? 'Solas geal' : `Soilse geala (${n})`} in airde agus fuinneog nó frithchaitheamh geal ${pos}: d’fhéadfaidís a bheith géar.`,
      'light.side': (pos) => `Fuinneog nó frithchaitheamh geal ${pos}: d’fhéadfadh sé a bheith géar.`,
      'light.large': 'D’fhéadfadh limistéir mhóra an-gheala a bheith géar.',
      'light.dark': 'D’fhéadfadh limistéir mhóra dhorcha tuirse a chur ar na súile.',
      'light.soft': 'Tá an soilsiú bog agus cothrom.',
      'clutter.low': 'Tá an radharc glan agus néata.',
      'clutter.mid': 'Cuireann roinnt rudaí agus sonraí gleo amhairc leis.',
      'clutter.high': 'Tá go leor sonraí beaga ag iomaíocht le haghaidh d’airde.',
      'clutter.objects': (n) => `Tá thart ar ${n} rud agus go leor sonraí beaga ag iomaíocht le haghaidh d’airde.`,
      'crowds.none': 'Níl aon duine le feiceáil.',
      'crowds.one': 'Tá duine amháin le feiceáil.',
      'crowds.some': (n) => `Daoine le feiceáil: ${n}.`,
      'crowds.many': (n) => `Daoine le feiceáil: ${n}. D’fhéadfadh sé a bheith plódaithe.`,
      'patterns.none': 'Níor aimsíodh aon phatrún láidir athfhillteach.',
      'patterns.at': (pos) => `D’fhéadfadh línte nó cruthanna athfhillteacha ${pos} a bheith dian ar na súile.`,
      'patterns.many': (k) => `D’fhéadfadh línte nó cruthanna athfhillteacha i ${k} limistéar a bheith dian ar na súile.`,
      'patterns.named': (label, pos) => `D’fhéadfadh ${label} (${pos}) a bheith dian ar na súile.`,
      'color.low': 'Tá na dathanna bog den chuid is mó, gan mórán codarsnachta.',
      'color.mid': 'Tá roinnt dathanna láidre nó codarsnacht ghéar ann.',
      'color.high': 'D’fhéadfadh dathanna an-gheala nó codarsnacht láidir a bheith glórach don tsúil.',
      'area.calmest': (pos) => `Tá an chuid is ciúine den ghrianghraf ${pos}.`,
      'area.allCalm': 'Tá an seomra ar fad ciúin, mar sin ba cheart go mbeadh áit ar bith ceart go leor.',
      'area.slight': (pos) => `Níl áit i bhfad níos ciúine ann, ach tá sé beagán níos ciúine ${pos}.`,
      'summary.calm': 'Tá an seomra seo measartha ciúin do na rudaí a roghnaigh tú a sheiceáil.',
      'summary.mixed': 'Níl aon rud ag seasamh amach go láidir, ach cuireann roinnt rudaí beaga le chéile.',
      'summary.busy': (list) => `D’fhéadfadh an seomra seo a bheith gnóthach: ${list}.`,
      'fix.area': (pos) => `Roghnaigh áit ${pos} sa seomra.`,
      'fix.light': 'Suigh i bhfad ó na soilse geala, nó bain triail as caipín nó spéaclaí daite.',
      'fix.patternsAt': (pos) => `Cas do shuíochán ón limistéar patrúnach ${pos}.`,
      'fix.patterns': 'Cas do shuíochán ó dhromchlaí patrúnacha.',
      'fix.crowds': 'Tar ag am níos ciúine, nó suigh in aice le himeall ionas go mbeidh níos lú daoine taobh thiar díot.',
      'fix.clutter': 'Féach ar bhalla simplí ionas go mbeidh níos lú rudaí ag tarraingt d’airde.',
      'fix.colorAt': (pos) => `Ná féach i dtreo an limistéir an-daite ${pos}.`,
      'fix.color': 'Ná féach i dtreo dathanna an-gheala nó codarsnacht láidir.',
      'fix.none': 'Níl aon athrú ag teastáil. Tá an seomra seo ceart go leor do do spreagthaí.',
      'warn.visionOff': 'Níl comhaireamh daoine ar siúl (mód taispeána), mar sin níl an seiceáil Sluaite san áireamh.',
      'warn.visionFailed': 'Ní raibh an tsamhail radhairc ar fáil, mar sin níor comhaireadh daoine.',
      disclaimer: 'Is áis é an scór ciúnais, ní uirlis leighis. Ní thaispeánann grianghraf amháin preabadh solais, fuaim ná boladh.',
    },
    errors: {
      noImage: 'Níor fuarthas aon ghrianghraf.',
      notImage: 'Ní féidir an comhad seo a léamh mar íomhá.',
      tooSmall: 'Tá an grianghraf ró-bheag le hanailísiú.',
      tooLarge: (mb) => `Tá an grianghraf rómhór (${mb} MB ar a mhéad).`,
      badField: 'Paraiméadar neamhbhailí.',
      failed: 'Tharla earráid agus an grianghraf á anailísiú.',
    },
  },
};

export function scanText(lang) {
  const T = TEXT[pickLang(lang)];
  const pos = (key) => T.positions[key] ?? key;
  /** Renders a { key, args } note; position-like args are translated. */
  const render = ({ key, args = [] }) => {
    if (key === 'summary.busy') {
      const [factorKeys, people] = args;
      return T.notes[key](factorKeys.map((k) => T.phrases[k](people)).join(T.and));
    }
    const entry = T.notes[key];
    if (typeof entry !== 'function') return entry;
    return entry(...args.map((a) => (typeof a === 'string' && T.positions[a] ? pos(a) : a)));
  };
  return { T, render };
}

export function scanErrorText(lang, code, ...args) {
  const entry = TEXT[pickLang(lang)].errors[code] ?? TEXT[pickLang(lang)].errors.failed;
  return typeof entry === 'function' ? entry(...args) : entry;
}
