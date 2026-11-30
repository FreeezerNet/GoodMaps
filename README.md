# Places.ie

**Places.ie** propose des **activités adaptées** aux besoins d’accessibilité de chacun
(fauteuil roulant, mobilité réduite, déficience visuelle ou auditive, etc.), à ses centres
d’intérêt, à son budget et au temps dont il dispose. Les suggestions sont générées par
une IA générative (Claude, d’Anthropic), renvoyées en **JSON validé** et affichées sur une carte.

Projet fil rouge du module *B3 – Coder avec l’IA générative* (EPSI).

## Fonctionnalités

| Écran (maquette) | Description |
| --- | --- |
| 1. Splash | Logo Places.ie et slogan « Suggestions d’activités adaptées » |
| 2. Formulaire « Bienvenue ! » | Ville, position GPS (optionnelle), besoins d’accessibilité, centres d’intérêt, accompagnement, budget, durée → bouton « Passer à la carte » |
| 3. Carte | Carte OpenStreetMap avec marqueurs, bouton « Obtenir des suggestions », fiche de l’activité (description, équipements d’accessibilité, horaires, adresse), boutons « Réservez en ligne » et « Appelez maintenant », avertissement IA |

Bonus :
- **Mémorisation** : les préférences sont enregistrées dans le navigateur (`localStorage`) et rechargées à la visite suivante.
- **Recommandations** : « Nouvelles suggestions » exclut les lieux déjà proposés pour en découvrir d’autres.
- **Géolocalisation** : suggestions proches de la position de l’utilisateur s’il l’autorise.
- **Parcours sensoriel apaisé** : pour les personnes hypersensibles (TSA, TDAH…), un itinéraire qui évite d’enchaîner les lieux bruyants ou bondés, termine au calme, insère des pauses avant l’épuisement (jauge d’« énergie sensorielle »), respecte le temps disponible et donne pour chaque étape ce qu’il faut savoir (affluence, bruit, espace calme, heures calmes). Voir [`docs/sensory-route-planning.md`](docs/sensory-route-planning.md).
- **Scanner un lieu** : depuis la fiche d’une activité, une photo du lieu donne un score de calme (0–100), repère sur l’image l’éclairage agressif, l’encombrement, les motifs, les couleurs vives (et la foule en mode IA), indique la zone la plus calme et des astuces rapides. Le résultat peut remplacer l’estimation de l’IA pour la lumière (et la foule) du lieu dans le parcours apaisé. La photo est analysée en mémoire et jamais enregistrée. Analyse d’image reprise de [Sensory-Safe Scanner](https://github.com/AsmaShoukat8/Sensory-safe) (Asma Shoukat, Mariam Azeem), avec l’autorisation des autrices ; Claude remplace Gemini pour compter les personnes.
- **Trois langues** : français, anglais et irlandais (Gaeilge). Sélecteur dans le formulaire et dans « À propos » ; langue du navigateur par défaut. L’interface, les choix du formulaire, les conseils du parcours, les erreurs, les données démo et les réponses de Claude suivent la langue choisie (champ `lang` : `fr`, `en`, `ga`).
- **Mode démo** : sans clé API, l’application fonctionne avec des données d’exemple (Paris).

## Stack

- **Back-end** : Node.js (≥ 20), Express 5, SDK `@anthropic-ai/sdk`, Zod (validation entrée et sortie)
- **Front-end** : HTML / CSS / JavaScript (modules ES), sans framework, Leaflet + OpenStreetMap
- **Tests** : `node:test` + Supertest
- **CI** : GitHub Actions (`.github/workflows/ci.yml`) : installation, `npm audit`, tests sur Node 20, 22 et 24

## Prérequis

- [Node.js](https://nodejs.org) **20 ou plus récent** (npm est inclus)
- Une connexion Internet (fond de carte OpenStreetMap)
- *Optionnel* : une clé API Anthropic. Sans clé, l’application tourne en **mode démo**.

## Installation

```bash
npm install
npm start              # http://localhost:3000
```

Pour activer les suggestions par IA, copier `.env.example` en `.env`
(`cp .env.example .env`, ou `copy .env.example .env` sous Windows),
renseigner `ANTHROPIC_API_KEY`, puis relancer `npm start`.

Scripts disponibles :

| Commande | Rôle |
| --- | --- |
| `npm start` | Lance le serveur |
| `npm run dev` | Lance le serveur avec rechargement automatique |
| `npm test` | Lance les tests (toujours en mode démo, sans appel payant) |

### Aperçu statique (sans serveur)

`npm run build:preview` génère `dist-preview/` : le vrai front-end, plus `preview/preview-api.js` qui
répond aux appels `/api/*` directement dans le navigateur avec la logique du mode démo (suggestions,
parcours apaisé, traductions, scan de photo en analyse de pixels). À ouvrir avec n’importe quel
serveur de fichiers statiques. `page.html` est la même page sans squelette HTML, pour les hôtes qui en
ajoutent un.

### Variables d’environnement

| Variable | Défaut | Rôle |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | *(vide)* | Clé API Anthropic. Vide = mode démo |
| `ANTHROPIC_MODEL` | `claude-opus-5-5` | Modèle utilisé |
| `SUGGESTION_MODE` | `auto` | `auto`, `ai` ou `mock` |
| `RATE_LIMIT_PER_MINUTE` | `10` | Nombre max de demandes de suggestions par minute et par IP |
| `PORT` | `3000` | Port HTTP |
| `ORS_API_KEY` | *(vide)* | Clé [openrouteservice](https://openrouteservice.org/dev/#/signup) : itinéraires réels (rues calmes et vertes à pied, profil fauteuil roulant). Vide = distances estimées |
| `ORS_URL` | `https://api.heigit.org/openrouteservice` | API openrouteservice (l’ancienne adresse `api.openrouteservice.org` est fermée depuis le 24/11/2026), ou une instance auto-hébergée |
| `ROUTING_MODE` | `auto` | `auto` (openrouteservice si configuré) ou `estimate` |

Derrière un proxy d’entreprise, Node 22+ lit `HTTPS_PROXY` avec `NODE_USE_ENV_PROXY=1`.

## Architecture

```
GoodMaps/
├── server/
│   ├── index.js                 # Démarrage du serveur
│   ├── app.js                   # App Express : sécurité, routes, fichiers statiques, erreurs
│   ├── config.js                # Configuration (variables d'environnement)
│   ├── i18n.js                  # Traductions serveur (fr / en / ga)
│   ├── schemas.js               # Options du formulaire + schémas Zod (entrée / JSON IA)
│   ├── routes/api.js            # /api/health, /api/options, /api/suggestions, /api/route, /api/scan
│   └── services/
│       ├── suggestionService.js # Choix IA / démo + nettoyage de la sortie
│       ├── aiSuggestions.js     # Appel à Claude (sorties structurées)
│       ├── sensoryRoute.js      # Planificateur de parcours sensoriel (déterministe, hors-ligne)
│       └── scan/                # Analyse de photo (d'après Sensory-Safe Scanner)
│       └── mockSuggestions.js   # Données de démonstration
├── public/
│   ├── index.html               # Les 3 écrans de la maquette
│   ├── css/style.css
│   ├── img/logo.svg
│   └── js/                      # app.js (orchestration), api.js, map.js, form.js, storage.js, i18n.js
├── docs/sensory-route-planning.md
├── tests/                       # api.test.js, sensoryRoute.test.js, scan.test.js, fixtures/
└── .github/workflows/ci.yml
```

### API

`POST /api/suggestions`

```json
{
  "city": "Paris",
  "accessibility": ["fauteuil"],
  "interests": ["culture", "patrimoine"],
  "sensory": ["bruit", "foule"],
  "company": "famille",
  "budget": "moyen",
  "duration": "demi_journee",
  "position": { "lat": 48.87, "lng": 2.33 },
  "exclude": ["Musée du Louvre"]
}
```

Réponse :

```json
{
  "mode": "ai",
  "city": "Paris",
  "center": { "lat": 48.8566, "lng": 2.3522 },
  "activities": [
    {
      "name": "Visite de l'Opéra Garnier",
      "category": "patrimoine",
      "description": "Explorez l'Opéra Garnier et son architecture magnifique avec des installations pour les PMR.",
      "address": "Place de l’Opéra, 75009 Paris",
      "lat": 48.872, "lng": 2.3316,
      "accessibilityFeatures": ["Ascenseurs", "Places réservées en salle"],
      "openingHours": "10h – 17h",
      "priceRange": "moyen",
      "bookingUrl": "https://www.operadeparis.fr/visites/palais-garnier",
      "phone": "+33171252423",
      "sensory": {
        "noise": "modere", "crowd": "eleve", "light": "modere", "smell": "faible",
        "quietSpace": "", "calmHours": "En semaine, dès l’ouverture"
      }
    }
  ]
}
```

`POST /api/route` : calcule un parcours apaisé à partir des activités suggérées
(sans appel à l’IA). Corps : `stops` (1 à 8 lieux avec `name`, `category`, `lat`, `lng`, `sensory`),
`duration`, et en option `start`, `startTime` (`HH:MM`), `accessibility`, `sensory`
(`bruit`, `foule`, `lumiere`, `odeurs`, `imprevus`). Réponse : `summary`, `steps`
(`start` / `walk` / `break` / `visit`), `path`, `skipped`, `warnings`. Détails dans
[`docs/sensory-route-planning.md`](docs/sensory-route-planning.md).

`POST /api/scan` (multipart) : champ `image` (photo, 12 Mo max), et en option `lang`,
`sensory` (tableau JSON des sensibilités) et `sensitivity` (`low`, `medium`, `high`).
Réponse : `calmScore`, `level`/`label`, `summary`, `factors[]` (`key`, `name`, `score`, `note`,
`spots` en % de l’image), `calmestArea`, `quickFixes`, `suggestedProfile` (`light`, et `crowd` en mode IA),
`warnings`, `disclaimer`.

Le JSON est garanti par les **sorties structurées** de l’API Claude (`output_config.format`
généré depuis le schéma Zod), ce qui répond au POC « récupérer un JSON bien formaté ».

## Sécurité

- La clé API reste côté serveur. Le navigateur n’appelle que `/api`.
- Entrées validées strictement par Zod (listes de valeurs autorisées, regex sur la ville, champs inconnus rejetés) et corps JSON limité à 10 ko.
- Limitation du débit sur la route payante (`express-rate-limit`).
- En-têtes HTTP de sécurité et **Content-Security-Policy** stricte (Helmet). Leaflet est servi localement, sans CDN tiers.
- Sortie de l’IA nettoyée : seules les URL `http(s)` sont gardées (pas de `javascript:`), téléphones et coordonnées sont filtrés, et tout le texte est affiché via `textContent` (pas d’injection HTML).
- Protection contre l’injection de prompt : les préférences sont passées comme données délimitées et le prompt système demande d’ignorer toute instruction qu’elles contiendraient.
- Les messages d’erreur renvoyés au client ne contiennent pas de trace interne.

## Méthodologie IA

- **Outils** : Claude Code (génération du projet), Claude via l’API Anthropic (moteur de suggestions).
- **Pré-prompt (prompt système)** : voir `SYSTEM_PROMPT` dans `server/services/aiSuggestions.js`. Il donne à l’IA son rôle (moteur de recommandation accessible), ses règles (lieux réels, équipements concrets, pas d’URL ni de numéro inventés) et la consigne anti-injection.
- **Fiabilité** : le schéma JSON est imposé, et la réponse est revérifiée côté serveur. Si le modèle refuse une demande, l’API bascule sur un modèle de secours (`fallbacks: "default"`).

## Limites

Les informations générées par l’IA (horaires, accessibilité, coordonnées) peuvent être
inexactes. L’interface le rappelle à l’utilisateur.
