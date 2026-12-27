# Voodoo Drink Library II

[Open the library](https://papasmurf0098.github.io/Voodoo-Dink-Library-II/) · iPhone-first static catalog and restaurant-service study tool. The app is useful without a backend or paid services.

## Current release

Verified main revision 813, commit `b6d3ec124cc991adae1304fdae677902e1fe982b`, tree `8de8467ce08c248893ceb7a627895f6d82060c39`, tested head `0c28233fd9fdaedb3c31b844103ce46374696c78`. [PR 233](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/233); [CI 52030668237](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/actions/runs/52030668237) 1,368 passed / 0 failed in both New York and UTC, 44 release hashes. [Pages 52031584716](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/actions/runs/52031584716) all required jobs successful, 127/127 exact public paths. 296 independent samples; Desktop fixture revision 813 at CSS320×568/root32: Voodoo Smash Burger special row 1629.92→1303.55px (326.38px less, 20.0% lower); optional restore exactly 1629.92px, regular description322.38px. Single-patty $9.99 and overall bar-hours remain visible; Raw Oysters retains 4–7 PM/minimum 3. No measured horizontal overflow or effective short targets. Checked separate 2022 Stella 5% sample, not venue ABV. Physical iPhone and VoiceOver unverified.

## Quick guide

- **Search and browse:** search drink identity or recorded flavor, then narrow by family, style, documented strength, menu status, cocktail section or dish. Exact aliases lead Best match. Ingredient-only, ordinary tasting, additional independent tasting (including exact stage) and original training are separate corpora. Additional tasting reviews are date- and sample-specific, not venue-bottle confirmation. Scoped single-word review exploration supports all-family or exact selected one/two-dish contexts with a direct return to the source.
- **Service brief and detail:** the documented palate comes first, then relevant pairing suggestions, confirmation needs and strength. Full profiles preserve aroma, texture, finish, original source notes and distinct historical or conditional references. For broad pairing lists, exact count and direct dish picker retain all suggestions without a long initial list.
- **Find a dish or special:** use a counted service selector and menu-name/component search, optional exact name when an ingredient matches multiple dishes, opt-in regular add-ons/requests where recorded, venue-weekday reference shortcut and explicit recovery. Explicit You Pick 2 shows eleven dated choice records (six soup/salad/side, five entree), distinct combination rate, exact cut choices and regular context kept separate. Other explicit special-rate scans can reveal ordinary dish descriptions with one local toggle; general program and item-specific windows/portions remain distinct. Typed aliases open the exact source, with no implicit special price or practice where scope is not established.
- **Pairings and compare:** choose a dish or two dishes, inspect shared and separate review-backed suggestions and both reasons, select an exact drink without expanding a large list. If no reviewed shared non-alcoholic suggestion exists, exact separate options or broader menu-listed non-alcoholic search are explicitly scoped; Back/Return preserves the previous dish or table context. Exact paired search evidence, original ingredient lines, price references and comparison scopes remain separate. Compare starts with taste/strength, then known source-specific price and recipe material; exact source jump and return, field-level original training comparison and no inferred recipe components.
- **Study:** bounded ten-card rounds for tasting, original builds or fields, pairings, categories/style, ingredients/techniques, published prices and recorded menu details/options. Explicit meal and special scope, exact source/portion/conditions, distinct price/detail and exact stage rounds. Pause, resume and finish without scores, streaks or timers; same-tab checkpoints reject changed sources while unrelated rounds survive. No current price/availability/allergy claim.
- **Original training:** readable shortcuts to exact recorded build pages/PDFs and their separate source-specific ingredient notes, quantities, garnish/ice and methods. Optional field practice and live links retain exact original context and return focus. Current venue menus and original training sheets are not interchangeable.

## Data, privacy and offline use

The app has no server-side user accounts, API key, runtime packages, telemetry or paid service. Saved profiles, groups, recent history and preferences remain on the current browser/device. Back up Saved to download saved IDs and group memberships; Restore merges without clearing existing saves and retains unavailable references for a later release. Links share only the selected public profile, not private groups or history. Unreadable/blocked storage is reported rather than silently cleared. Preserve the existing `nightcap:v2:*` keys and backup compatibility.

The service worker checks release-pinned exact assets before caching or replacing them. The optional food menu can fail or load later without blocking drink lookup. Original PDFs can be saved individually; Check offline files reports locally verified availability, the controlling cache revision and repair options. The footer page revision identifies the loaded runtime, not necessarily the latest deployment. If the cache edition differs, close all library tabs and reopen before checking again. If an update is ready, close all library tabs/windows and reopen. For each meaningful runtime release, increment the literal APP_REVISION in js/app.js to the planned revision number before regenerating release hashes; the worker revision is generated from that same value. Browser storage can be cleared or evicted; a physical iPhone, native touch/VoiceOver and installed disconnect behavior have not been verified.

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

No application build step. GitHub Actions validates the entire check suite on Node 22 in America/New_York and Node 24 in UTC on PRs and pushes; jobs explicitly assert the runtime time zone. Verify the exact tested branch/tree, merge only after passing CI, and independently confirm Pages deployment and live assets. The [responsive QA fixture](tests/browser/layout.html) measures desktop rendering at CSS widths 320, 390 and 768 and heights 568, 720 and 844; it distinguishes raw small native controls from effective label-covered targets. Measurements are not physical-device or actual user behavior.

Core files:

- `data/drinks.json` and identical compatibility copy `drinks.json`: active catalog, archived source-record values and source claims.
- `data/food.json`: named dishes and menu evidence; `audits/`: audit and reviewed pairing ledgers.
- `js/catalog.js`, `js/app.js`, `js/route.js`, `js/data.js`, `js/storage.js`: search, interaction, route, validation and local storage.
- `js/build-sheets.js`, `assets/build-sheets/`: exact original field transcriptions and evidence-linked notes.
- `styles.css`, `sw.js`, `tests/`: responsive UI, offline release, regression tests.

**Do not regenerate the active catalog from the legacy DOCX parser.** The input documents and prior values are preserved as provenance; the reviewed catalog is authoritative. Maintain stable IDs/links and exact synchronized catalog copies. Never fabricate tasting details or use a producer reference as venue-bottle verification.


## Development records

[Next session](NEXT_SESSION.md) · [Release notes](RELEASE_NOTES.md) · [Research audit](RESEARCH_AUDIT.md) · [Metrics](METRICS.md) · [Backlog](BACKLOG.md) · [Architecture](architecture.md) · [Original README history](README_HISTORY_2026-12-24.md) · [Archives through 121](CHECKPOINT_HISTORY_001-121.md).

Exact documentation through 499: [README.md](README_HISTORY_through-499.md) · [NEXT_SESSION.md](NEXT_SESSION_HISTORY_through-499.md) · [BACKLOG.md](BACKLOG_HISTORY_through-499.md) · [METRICS.md](METRICS_HISTORY_through-499.md) · [RELEASE_NOTES.md](RELEASE_NOTES_HISTORY_through-499.md). [Manifest](audits/docs-archive-through-499.json).

Exact documentation through 635: [README.md](README_HISTORY_through-635.md) · [NEXT_SESSION.md](NEXT_SESSION_HISTORY_through-635.md) · [BACKLOG.md](BACKLOG_HISTORY_through-635.md) · [METRICS.md](METRICS_HISTORY_through-635.md) · [RELEASE_NOTES.md](RELEASE_NOTES_HISTORY_through-635.md). [Manifest](audits/docs-archive-through-635.json).

Exact documentation through 710: [README.md](README_HISTORY_through-710.md) · [NEXT_SESSION.md](NEXT_SESSION_HISTORY_through-710.md) · [BACKLOG.md](BACKLOG_HISTORY_through-710.md) · [METRICS.md](METRICS_HISTORY_through-710.md) · [RELEASE_NOTES.md](RELEASE_NOTES_HISTORY_through-710.md). [Manifest](audits/docs-archive-through-710.json).

Exact documentation through 813: [README.md](README_HISTORY_through-813.md) · [NEXT_SESSION.md](NEXT_SESSION_HISTORY_through-813.md) · [BACKLOG.md](BACKLOG_HISTORY_through-813.md) · [METRICS.md](METRICS_HISTORY_through-813.md) · [RELEASE_NOTES.md](RELEASE_NOTES_HISTORY_through-813.md). [Manifest](audits/docs-archive-through-813.json).
