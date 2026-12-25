# Voodoo Drink Library II

[Open the live library](https://papasmurf0098.github.io/Voodoo-Dink-Library-II/) · iPhone-first, static GitHub Pages · serves locally after the initial verified cache.

A tasting and service reference for Voodoo Bayou, Palm Beach Gardens. 360 stored beverage records (359 distinct profiles), 49 active menu dishes, 749 editorial drink/dish suggestions, and 25 readable original training sheets containing 237 exact transcribed source lines. Menu listings and producer references are educational records, not confirmation of current stock, actual pours, recipes, vintages, or allergy status.

## Development candidate

Rounds 179–184: five additional exact agave/amaro tasting samples (48 total), 17 corrected lunch/dinner service labels, seven previously omitted location-listed dishes, 31 source-qualified editorial suggestions, stage-first profile notes, compatible paused practice recovery, and consolidated shared evidence links. Publication and full validation are tracked separately below.

## Current live release

178 development rounds deployed through [PR #65](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/65); 533 tests locally, UTC and New York, Node 22/24 CI, 15 exact public assets. Nine counted flavor filters distinguish primary sensory notes, including 71 documented sweet-note and 22 dry-impression profiles (not measured sugar). Forty-three scoped independent tasting references (20 Whiskey) can be browsed from Refine. Select all additional reviews, aroma, palate/texture, or finish for exact word matches, source-aware recall and comparison; narrow empty selections can widen to all review stages without dropping the filters. Primary tasting and flavor counts remain distinct. Compare can search exact dish suggestions with independent dish selection and one-tap reciprocal pairing navigation; original recipe practice preserves exact lines and return context. Native iPhone and VoiceOver remain unverified. See [NEXT_SESSION.md](NEXT_SESSION.md).

## Find, compare and study

- **Browse / search:** Exact names and aliases lead Best match. Narrow by family, category, taste/texture, documented strength reference, menu status, cocktail menu section, dish or Saved group. Ingredient-only, tasting-only and original training search are distinct corpora. Search matches identify their context; unresolved tasting claims do not enter positive flavor matches.
- **Service brief:** The documented palate comes first, followed by relevant pairing and source scope. The full profile retains aroma, body, finish, qualified strength, provenance and original sources. Menu-listed and historical references are distinguished, not actual stock claims.
- **Compare:** Open the in-profile comparison, select a related drink or search by name, producer, alias or category. Palate, aroma, body, finish and strength appear before the longer recipe comparison. Exact identical wording is marked only within the same source field; quantities, differing versions, warnings and full original lines remain intact. Compare a particular dish without altering the library filter, and use Previous/Return to restore the exact reading context.
- **Recipe / ingredient references:** Original training pages remain separate from current menu descriptions. Named product and technique notes link to their precise documented sources, including 19 ingredient-only product notes, 26 exact recipe associations and 22 original source lines. Exact original fields constrain product search and practice; the Angostura aromatic bitters note is separate from Amaro di ANGOSTURA and from generic orange bitters.
- **Find a dish:** Search recorded menu names, components and service; choose a dish to see its editorial pairing reasons, scoped evidence and reviewed examples without inventing tested matches. The full catalog is always accessible.
- **Study:** Practice bounded rounds of ten eligible cards for tasting, original builds, pairings, category/style, ingredient/technique terms or named products. Pause, resume, mark for review or finish without scores, streaks, timers or persistent study analytics.

## Data, privacy and offline use

The app has no server-side user accounts, API key, runtime packages, telemetry or paid service. Saved profiles, groups, recent history and preferences remain on the current browser/device. Back up Saved to download saved IDs and group memberships; Restore merges without clearing existing saves and retains unavailable references for a later release. Links share only the selected public profile, not private groups or history. Unreadable/blocked storage is reported rather than silently cleared. Preserve the existing `nightcap:v2:*` keys and backup compatibility.

The service worker checks release-pinned exact assets before caching or replacing them. The optional food menu can fail or load later without blocking drink lookup. Original PDFs can be saved individually; Check offline files reports locally verified availability and repair options. If an update is ready, close all library tabs/windows and reopen. Browser storage can be cleared or evicted; a physical iPhone, native touch/VoiceOver and installed disconnect behavior have not been verified.

## Development

Serve the repository root over HTTP (not `file://`):

```sh
python -m http.server 4173
```

Use Node.js 22.22.2+, 24.15.0+ or 26+ for tests:

```sh
npm ci --ignore-scripts
node scripts/update-release-hashes.mjs # after changing protected assets or sw.js
npm run check
git diff --check
cmp data/drinks.json drinks.json
```

No application build step. GitHub Actions validates Node 22 and 24 on PRs and pushes. Verify the exact tested branch/tree, merge only after passing CI, and independently confirm Pages deployment and live assets. The [responsive QA fixture](tests/browser/layout.html) measures desktop rendering at CSS widths 320, 390 and 768 and heights 568, 720 and 844; it distinguishes raw small native controls from effective label-covered targets. Measurements are not physical-device or actual user behavior.

Core files:

- `data/drinks.json` and identical compatibility copy `drinks.json`: active catalog, archived source-record values and source claims.
- `data/food.json`: named dishes and menu evidence; `audits/`: audit and reviewed pairing ledgers.
- `js/catalog.js`, `js/app.js`, `js/route.js`, `js/data.js`, `js/storage.js`: search, interaction, route, validation and local storage.
- `js/build-sheets.js`, `assets/build-sheets/`: exact original field transcriptions and evidence-linked notes.
- `styles.css`, `sw.js`, `tests/`: responsive UI, offline release, regression tests.

**Do not regenerate the active catalog from the legacy DOCX parser.** The input documents and prior values are preserved as provenance; the reviewed catalog is authoritative. Maintain stable IDs/links and exact synchronized catalog copies. Never fabricate tasting details or use a producer reference as venue-bottle verification.

## Development records

[Next session](NEXT_SESSION.md) · [Release notes](RELEASE_NOTES.md) · [Research audit](RESEARCH_AUDIT.md) · [Metrics](METRICS.md) · [Backlog](BACKLOG.md) · [Architecture](architecture.md) · [Original README history](README_HISTORY_2026-12-24.md) · [Archived checkpoints 1–121](CHECKPOINT_HISTORY_001-121.md).
