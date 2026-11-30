# Sensory Route Planning — upgrade specification

Status: **Phase 1 implemented** (this branch) · Phases 2–4 proposed

## 1. Why

Places.ie already filters places by physical accessibility. But for many people the hardest
part of an outing is **sensory**, not physical: noise, crowds, harsh lighting, strong smells and the
unpredictability of a new place. This includes autistic people, people with ADHD or sensory
processing differences, migraine, PTSD, chronic fatigue, and often children and their carers.

What they ask for is consistent:

1. **Know what to expect** before going (predictability lowers anxiety).
2. **Avoid stacking intense places** and pace the day with recovery time.
3. **Have a plan B**: a quiet spot nearby, a way to leave early.
4. **Go at the calm time** (opening, weekdays, outside school holidays).

Sensory route planning turns a list of suggestions into a **calm, predictable itinerary** that does
exactly that.

## 2. User experience

| Step | What the user sees |
| --- | --- |
| Preferences | New accessibility need *Hypersensibilité sensorielle (TSA, TDAH…)* and an optional **Sensibilités sensorielles** group: Bruit, Foule, Lumières vives, Odeurs fortes, Besoin de prévisibilité. |
| Activity card | A compact **sensory profile** (Bruit / Affluence / Lumière / Odeurs, each faible · modéré · élevé, dots + text, never colour alone). |
| Route | A **Départ à** time picker and a **Planifier un parcours apaisé** button. |
| Itinerary | A summary (times, stops, breaks, distance, peak intensity), an **energy meter** for the end of the day, warnings, places left out and why, and a step-by-step **timeline**: visits (arrival/departure time, intensity badge, tips), walking legs, quiet breaks with where to take them. |
| Map | Dashed route line in a calm teal, numbered stops coloured by intensity, a pause marker for each break, places not in the route dimmed. |

Design principles applied to the UI: low-arousal palette for the route view, explicit text labels,
`prefers-reduced-motion` respected (no smooth scroll), all AI/user text rendered with `textContent`.

### Languages

The whole feature is available in **French, English and Irish (Gaeilge)**. Option keys, sensory level
keys (`faible`/`modere`/`eleve`) and route level keys (`calm`/`moderate`/`intense`) never change;
only labels do. Requests carry `lang` (`fr` | `en` | `ga`); the planner returns `levelLabel` next to
`level`. Server texts live in `server/i18n.js`, interface texts in `public/js/i18n.js`, demo-data
translations in `server/services/mockTranslations.js`. The Irish text should be reviewed by a fluent
speaker before release.

## 3. Data model

Every activity now has a `sensory` profile (in the Claude structured-output schema and in the demo data):

```json
"sensory": {
  "noise": "faible | modere | eleve",
  "crowd": "faible | modere | eleve",
  "light": "faible | modere | eleve",
  "smell": "faible | modere | eleve",
  "quietSpace": "jardin du musée",
  "calmHours": "En semaine, en fin de matinée"
}
```

The system prompt tells Claude to estimate honestly, to use `modere` when unsure, and to leave
`quietSpace` empty rather than invent one. When the user reports sensitivities, the prompt and the demo
ranking both favour calmer places.

## 4. API

`POST /api/route` (deterministic, no AI cost, rate-limited to 60/min/IP)

```json
{
  "stops": [{ "name": "…", "category": "culture", "lat": 48.86, "lng": 2.33, "sensory": { … } }],
  "start": { "lat": 48.87, "lng": 2.33 },
  "startTime": "10:00",
  "accessibility": ["fauteuil", "sensoriel"],
  "sensory": ["bruit", "foule"],
  "duration": "demi_journee"
}
```

Response: `summary` (stops, breaks, totalMinutes, walkingMinutes, distanceKm, startTime, endTime,
energyEnd, peakLoad, level, speedKmh), `steps[]` (`start` | `walk` | `break` | `visit`), `path`
(lat/lng polyline), `skipped[]`, `warnings[]`, `disclaimer`.

The stops come back from the browser, so the request is validated strictly with Zod: at most 8 stops,
bounded strings, enums only, unknown keys rejected, `HH:MM` time.

## 5. Planning algorithm (`server/services/sensoryRoute.js`)

**Sensory load (0–10) per place.** Weighted average of the four dimensions (faible = 0,
modéré = 1, élevé = 2). Dimensions the user is sensitive to weigh ×3. Missing profile = modéré +
`uncertain` flag.

**Sensory energy (spoon-style budget).** Start at 100 %.
- Visit: `(2 + 3.5 × load) × hours` (a 90-min intense visit ≈ −45, a 45-min calm park ≈ −2).
- Walking: −6 per hour.
- Quiet break (20 min): +25.

**Ordering.** All permutations are evaluated (≤ 8 stops, at most 40,320 orders, a few ms). Cost =
walking minutes + 60 for every pair of intense places in a row (120 if the user reported sensitivities)
+ 4 × load of the last stop (end calm). Walking time uses haversine distance × 1.3 street factor and the
slowest relevant speed (4.5 km/h by default, 3.5 wheelchair / low vision, 3 reduced mobility, 4 pushchair).

**Breaks.** Before each leg + visit, if energy would drop below 25 %, a break is inserted, preferably
at the previous place's quiet space, or at the previous place if it is calm.

**Time budget.** 1 h → 90 min, half day → 240 min, day → 480 min. While the plan does not fit, the
most draining stop is dropped and reported in `skipped`.

**Advice per stop.** Ear defenders if loud and noise-sensitive; calm hours if crowded; tinted glasses
if bright and light-sensitive; smells; the on-site quiet space; expected duration and "find the
entrance, exit and toilets first" if the user needs predictability; a check-with-the-venue note when
the profile is unknown.

**Warnings.** Stops likely to be draining, a day ending below 15 % energy (keep a way home), unknown
profiles.

## 6. Testing

`tests/sensoryRoute.test.js` covers load weighting, no back-to-back intense stops, ending calm, break
insertion, time-budget trimming, timeline consistency, slower mobility speeds, tip generation, the
user's start position, the end-to-end API, and input rejection. `npm test` runs 24 tests in demo mode
(no paid API call).

## 7. Known limitations (Phase 1)

- ~~Distances are straight-line × 1.3~~ → real streets since Phase 2 when openrouteservice is configured;
  the estimate remains the fallback.
- Sensory profiles come from the AI or demo data: **indicative only**, and the UI says so.
- Calm hours are advice; the planner does not yet schedule visits *at* those hours or check opening hours.
- Energy constants are heuristics, not personalised.

## 7b. Room scan (implemented)

`POST /api/scan` analyses a photo of a place (code in `server/services/scan/`, ported from
[Sensory-Safe Scanner](https://github.com/AsmaShoukat8/Sensory-safe) by Asma Shoukat and Mariam Azeem,
with their permission). Pixel maths, offline, finds harsh lighting and glare, clutter, repeating
patterns and strong colours, and the calmest area of the photo. In AI mode, Claude counts people and
objects and names patterns (Gemini in the original). Factors are weighted by the user's sensitivities
(`lumiere`, `foule`, plus the new `motifs`, `desordre`, `couleurs`), and all text is in fr/en/ga.
"Use this scan for my route" replaces the place's `light` (and `crowd`) level with the measured one,
shown as *measured* on the card. Photos are processed in memory and never stored. A photo cannot show
sound, smell or flicker; the UI says so.

## 8. Roadmap

### Phase 2 — Real, quieter streets (implemented)

`server/services/streetRouting.js` calls openrouteservice (`ORS_API_KEY`, hosted at
`https://api.heigit.org/openrouteservice` since api.openrouteservice.org closed on 2026-11-24, or a
self-hosted `ORS_URL`). A distance matrix orders the stops on real walking distances; each chosen leg
is then routed with the person's profile and the plan is recomputed with those lengths:

| Person | ORS profile | Options |
| --- | --- | --- |
| Wheelchair | `wheelchair` | max incline 6 %, max sloped kerb 6 cm, min width 0.9 m |
| Noise / crowd sensitive, or sensory need | `foot-walking` | weightings quiet 1, green 0.8 |
| Others | `foot-walking` | weightings quiet 0.6, green 0.5 |
| Reduced mobility, pushchair, low vision | `foot-walking` | + avoid steps |

Walking time still uses the person's own speed. Results are cached in memory (daily quota). If ORS is
down, the planner falls back to the estimate and says so; a leg that fails keeps its matrix distance.
The map draws the real street shapes; walk steps say "via quieter streets" or "wheelchair-accessible
route"; attribution: © openrouteservice.org by HeiGIT · © OpenStreetMap contributors.

Recommended engine: **openrouteservice** (wheelchair profile with kerb/incline/surface limits and
built-in *quiet* and *green* weightings for walking), self-hosted with Docker on Irish OSM data or via
its API. Alternative: **GraphHopper** with custom models. The old openrouteservice-app and
graphhopper-maps front ends are not needed: Places.ie keeps its own map and calls the router from
the server. (FAR Planner was reviewed and is for robots, not street routing.)

- Street routing via a self-hosted **OSRM** or **openrouteservice** (`foot-walking` and `wheelchair`
  profiles), behind a server proxy so the CSP stays `connect-src 'self'`.
- **Quiet-street weighting**: penalise edges near primary roads, OSM `highway=primary|trunk`, markets,
  stations; prefer parks and `highway=pedestrian|living_street`. Add environmental noise maps where
  open data exists (e.g. Bruitparif for Île-de-France, EU END strategic noise maps).
- Quiet break spots from OSM (`leisure=park`, `amenity=bench`, `amenity=library`, places of worship
  open to visitors) instead of generic advice.

### Phase 3 — Time-aware and personal
- Store scan scores and on-device noise measurements (number only, never audio or photos) per place,
  and show them as a measured-intensity layer on the map once there is enough data.
- Schedule each visit inside its calm hours and opening hours (time-window optimisation).
- Personal sensory profile: let users tune weights and energy (e.g. "I need a break every hour") and
  learn from feedback ("this place was too loud").
- Community sensory reports per place (timestamped noise/crowd ratings), moderated, shown alongside AI
  estimates with clear provenance.

### Phase 4 — On the day
- "Social story" mode: a printable or offline step-by-step story with photos of entrances.
- Live mode: next-step notifications, "I need to leave now" button giving the quickest calm route home,
  share the plan with a carer.
- Offline caching of the plan and map tiles (PWA).

## 9. Rollout and success metrics

- Ship behind the existing UI (the button appears only after suggestions), no breaking API change: the
  `sensory` preference is optional and old saved preferences still load.
- Measure: share of sessions that plan a route, routes completed vs. abandoned, "too intense" feedback
  per place, number of breaks used.
- Validate with autistic users and carers (co-design sessions) before tuning constants.
