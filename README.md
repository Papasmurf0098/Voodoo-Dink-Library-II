# Voodoo Drink Library II

[Open the live library](https://papasmurf0098.github.io/Voodoo-Dink-Library-II/) · iPhone-first, static GitHub Pages · serves locally after the initial verified cache.

A tasting and service reference for Voodoo Bayou, Palm Beach Gardens. 360 stored beverage records (359 distinct profiles), 67 active menu dishes, 838 verified editorial drink/dish suggestions, and 25 readable original training sheets containing 237 exact transcribed source lines. Menu listings and producer references are educational records, not confirmation of current stock, actual pours, recipes, vintages, or allergy status.

## Current release

791 is verified live: 1,221 CI tests passed in each of America/New_York and UTC; all 121 checked public paths matched the tested files. 271 verified independent tasting references supplement the 359 distinct profiles. The individual drink review is complete. See [verified handoff](NEXT_SESSION.md) and [release notes](RELEASE_NOTES.md) for deployment evidence; physical iPhone and VoiceOver remain unverified.

Verified 790 adds a Keep both dishes choice when an independent review is opened directly from a verified shared table result. It counts exact review terms within both dishes and opens the existing shared panel; the first-dish catalog stays separate. Verified 791 adds a direct alphabetic picker when more than six drinks match both selected dishes. It opens the same scoped profile without expanding the list; Back preserves the exact name and both dishes. Candidate 792 extends the existing comparison scope and pairing selector to retain both dishes, with exact per-drink reasons and an explicit missing-suggestion state. Full verification pending.

## Find, compare and study

- **Regular price scan:** In an exact regular cocktail section or explicit Beer, RTD, Mocktail, Soft Drink or Water family, opt in to display recorded menu rates. Ordinary cards remain uncluttered; explicit Brunch scan shows seven profiles and nine separate printed rates, including conflicting daily prices; other special prices remain scoped.

- **Browse / search:** Exact names and aliases lead Best match. Narrow by family, category, taste/texture, documented strength reference, menu status, cocktail menu section, dish or Saved group. Ingredient-only, tasting-only and original training search are distinct corpora. Search matches identify their context; unresolved tasting claims do not enter positive flavor matches. Verified 782 adds an optional “Find drinks with matching review notes” disclosure below an independent review, separate from ordinary primary palate exploration. Up to four useful single words per recorded stage link to exact counted same-family review results; one return restores the source disclosure and note. It does not equate sample tastes or venue bottles. Verified 789 lets you optionally keep a recorded selected dish pairing while exploring, without adding a separate list or implying tested pairings; the all-family scope remains the default. Verified 790 extends that same selector to the exact two-dish shared table context, with an explicit shared count and direct return to the source.
- **Service brief:** The documented palate comes first, followed by relevant pairing and source scope. Profiles with at least eight recorded dish suggestions show three examples, exact count and a direct alphabetic in-profile dish picker; every original pairing remains in the full section. Nonstandard dish service (e.g. Brunch, a Thursday or lunch special, dessert) is labeled from the exact checked menu in detailed pairings and the picker, without implying live availability. The full profile retains aroma, body, finish, qualified strength, provenance and original sources. Menu-listed and historical references are distinguished, not actual stock claims.
- **Compare:** Open the in-profile comparison, select a related drink or search by name, producer, alias or category. Palate, aroma, body, finish and strength appear before separate known menu price references and the longer recipe comparison. For material confirmation cases, an optional primary-review evidence disclosure immediately after strength keeps exact dated sources with their individual drinks (verified 745–746), with an exact close-and-return control after the sources. A price jump is offered only when at least one exact reference exists. For two exact original pages, jump directly to the training comparison; otherwise jump only to recorded ingredients if present. Explicit links move between these distinct sources and back to the comparison top; paired original field jumps reach exact headings and return to their source controls. Exact identical wording is marked only within the same source field; quantities, differing versions, warnings and full original lines remain intact. Long comparisons retain all recorded dishes in an optional disclosure with three examples and exact count; specific comparisons display dated nonregular menu labels when available. Compare a particular dish without altering the library filter, and use Previous/Return to restore the exact reading context.
- **Recipe / ingredient references:** Original training pages remain separate from current menu descriptions. Named product and technique notes link to their precise documented sources, including exact source-scoped product and technique associations. Revision 723 adds a direct one-tap readable original build shortcut from the profile hero and an exact return, separate from the PDF and offline-save controls. Exact original fields constrain product search and practice; the Angostura aromatic bitters note is separate from Amaro di ANGOSTURA and from generic orange bitters.
- **Find a dish:** Search recorded menu names, components and service with a counted service selector, venue-weekday reference shortcut and one-tap scoped recovery; choose a dish to see its editorial pairing reasons, scoped evidence and reviewed examples without inventing tested matches. Where no reviewed non-alcoholic match exists, optionally browse general menu-listed non-alcoholic drinks with clear dish/filter removal; An explicit in-app Return to dish restores the exact prior history context, also available through ordinary Back. For two dishes, find shared suggestions, search the second dish, inspect both reasons, or swap the main dish without losing the pair. Verified 747–751 brings the exact active tasting, training, ingredient, broad search and flavor excerpts into dish examples and shared table cards, separate from the primary preview; scoped result inspection opens the matching source, and explicit numeric proof searches show the recorded proof alongside reference ABV. Verified 752–756 keeps matched notes and pairing reasons in the reading path, folds the separately scoped primary preview only for specialized search, and preserves exact disclosure state through pagination and sorting. Verified 757 adds a single-tap local Why these dishes?/Why this dish? jump for specialized source matches, with exact reason focus and return to the matching evidence. If no reviewed non-alcoholic drink matches both dishes, each exact separate option opens its own scoped reference without changing the original table; return restores the same option. Where source-eligible, Study both dishes starts a separate bounded practice round for the same selection. The full catalog is always accessible. Verified 783–788 adds a separate regular Lunch/Dinner options disclosure for six dishes. Optional add-ons and the specific Bolognese request appear only as dated ordering context, not base ingredients, special-program inclusions, prices, availability or dietary clearance.
- **Study:** Practice bounded rounds of ten eligible cards for tasting, original builds, pairings, category/style, ingredient/technique terms or named products. Pause, resume, mark for review or finish without scores, streaks, timers or persistent study analytics. An explicit original training field can be practiced separately from full builds; individual checkpoints remain same-tab. Additional independent tasting references can be searched and practiced by exact stage.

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

[Next session](NEXT_SESSION.md) · [Release notes](RELEASE_NOTES.md) · [Research audit](RESEARCH_AUDIT.md) · [Metrics](METRICS.md) · [Backlog](BACKLOG.md) · [Architecture](architecture.md) · [Original README history](README_HISTORY_2026-12-24.md) · [Archived checkpoints 1–121](CHECKPOINT_HISTORY_001-121.md).

Historical navigation documents archived byte-for-byte through revision 499: [README.md](README_HISTORY_through-499.md) · [NEXT_SESSION.md](NEXT_SESSION_HISTORY_through-499.md) · [BACKLOG.md](BACKLOG_HISTORY_through-499.md) · [METRICS.md](METRICS_HISTORY_through-499.md) · [RELEASE_NOTES.md](RELEASE_NOTES_HISTORY_through-499.md). [Archive manifest](audits/docs-archive-through-499.json). Earlier archives through 383: [README.md](README_HISTORY_through-383.md) · [NEXT_SESSION.md](NEXT_SESSION_HISTORY_through-383.md) · [BACKLOG.md](BACKLOG_HISTORY_through-383.md) · [METRICS.md](METRICS_HISTORY_through-383.md) · [RELEASE_NOTES.md](RELEASE_NOTES_HISTORY_through-383.md). Earlier archive links remain available in each snapshot.

Historical active documents archived byte-for-byte through 635: [README.md](README_HISTORY_through-635.md) · [NEXT_SESSION.md](NEXT_SESSION_HISTORY_through-635.md) · [BACKLOG.md](BACKLOG_HISTORY_through-635.md) · [METRICS.md](METRICS_HISTORY_through-635.md) · [RELEASE_NOTES.md](RELEASE_NOTES_HISTORY_through-635.md). [Manifest](audits/docs-archive-through-635.json).

Exact active documents at verified revision 710: [README.md](README_HISTORY_through-710.md) · [NEXT_SESSION.md](NEXT_SESSION_HISTORY_through-710.md) · [BACKLOG.md](BACKLOG_HISTORY_through-710.md) · [METRICS.md](METRICS_HISTORY_through-710.md) · [RELEASE_NOTES.md](RELEASE_NOTES_HISTORY_through-710.md). [Manifest](audits/docs-archive-through-710.json).
