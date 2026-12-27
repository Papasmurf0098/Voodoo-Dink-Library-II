# Voodoo Drink Library II

[Open the library](https://papasmurf0098.github.io/Voodoo-Dink-Library-II/) · iPhone-first static catalog and restaurant-service study tool. The app is useful without a backend or paid services.

## Current release

Verified revision 1006: [PR271](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/271), 1,860 tests per zone, 278 exact published files; eight CSS320×568 doubled-text layouts verified. Exact tasting-stage questions and return. Not physical phone testing.

## Quick guide

- **Search:** type a drink name, flavor, price, strength or exact question. Try “Which cocktails contain orgeat?”, “Which original cocktail builds use orgeat?”, “What bourbon pairs with Cajun Ribeye?” or “How much is Gumbo Ya Ya?”. Exact recorded word questions show prospective counts; explicitly open the source corpus, then restore the preceding search. Quoted ingredient and tasting searches match exact recorded words; removing quotes restores word-start search. Try “Which bourbons have vanilla on the palate?” or “Which whiskeys have pine in additional palate notes?” to keep primary and independent reference stages separate. Exact question and return controls wait for committed text composition. No allergen clearance.
- **Refine:** narrow by family, category, dish, flavor, strength evidence, menu status/section or distinct corpus (all text, recorded ingredients, original training, primary and independent tasting). Seven published beverage programs and venue weekday shortcuts have their own dated source scopes, not verified current eligibility or service. Regular price searches accept exact amounts, ranges and budgets with original serving units separate from promotion rates.
- **Drink profiles:** service brief leads with documented palate or clearly marked expectation, relevant pairing, reference strength and caveats. Full detail retains original aroma/body/finish, references and distinct historical/conditional sources. Label-check candidates can be explicitly added to a local Saved group and used to prepare a blank on-site inspection checklist; this never confirms actual stock or proof.
- **Food and pairings:** find a named dish, components, service, regular price/portion or dated special separately from drink results. Kids, sides, ordering options and official allergen guides remain source references, not substitutes for pairing or current allergy verification. Select one or two dishes to view shared/separate reviewed suggestions and editorial reasons. Exact in-app returns retain prior context.
- **Compare:** compare drink identity, palate and strength, documented recipe/price placements, original training fields and evidence scope. Named proof and higher-ABV questions use stored recorded reference numbers only. Compare price/proof search or matching numeric source filters do not establish actual venue bottles or serving size.
- **Study:** optional bounded ten-card rounds for source-specific tasting, original builds/fields, ingredients/techniques, categories/style, pairing, menu details/prices and eligible reference strength. Pause/resume without streaks or timers. Numeric source-matched practice is distinct from recorded-only/conflicting references; changed evidence cannot silently migrate an old round.
- **Original training** opens exact readable build lines and original PDFs including measures, garnish, ice and method. Historical and current venue recipe references stay separate; no inferred ingredients.
- **Detailed workflows:** [Exact verified 999 guide and prior feature history](README_HISTORY_through-999.md), [research evidence](RESEARCH_AUDIT.md), [release notes](RELEASE_NOTES.md).

## Data, privacy and offline use

The app has no server-side user accounts, API key, runtime packages, telemetry or paid service. Saved profiles, groups, recent history and preferences remain on the current browser/device. Back up Saved to download saved IDs and group memberships; Restore merges without clearing existing saves and retains unavailable references for a later release. Links share only the selected public profile, not private groups or history. Unreadable/blocked storage is reported rather than silently cleared. Preserve the existing `nightcap:v2:*` keys and backup compatibility.

The service worker checks release-pinned exact assets before caching or replacing them. The optional food menu can fail or load later without blocking drink lookup. Original PDFs can be saved individually. Check offline files reports locally verified availability, the controlling cache revision and repair options; a current verified core/menu also offers an explicit optional pack (up to 14 MB), with cancel/retry and a final cache readback. No automatic PDF pack download. The footer page revision identifies the loaded runtime, not necessarily the latest deployment. If the cache edition differs, close all library tabs and reopen before checking again. If an update is ready, close all library tabs/windows and reopen. For each meaningful runtime release, increment the literal APP_REVISION in js/app.js to the planned revision number before regenerating release hashes; the worker revision is generated from that same value. Browser storage can be cleared or evicted; a physical iPhone, native touch/VoiceOver and installed disconnect behavior have not been verified.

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

Archive 499: [README](README_HISTORY_through-499.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-499.md) · [BACKLOG](BACKLOG_HISTORY_through-499.md) · [METRICS](METRICS_HISTORY_through-499.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-499.md). [Manifest](audits/docs-archive-through-499.json).

Archive 635: [README](README_HISTORY_through-635.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-635.md) · [BACKLOG](BACKLOG_HISTORY_through-635.md) · [METRICS](METRICS_HISTORY_through-635.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-635.md). [Manifest](audits/docs-archive-through-635.json).

Archive 710: [README](README_HISTORY_through-710.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-710.md) · [BACKLOG](BACKLOG_HISTORY_through-710.md) · [METRICS](METRICS_HISTORY_through-710.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-710.md). [Manifest](audits/docs-archive-through-710.json).

Archive 813: [README](README_HISTORY_through-813.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-813.md) · [BACKLOG](BACKLOG_HISTORY_through-813.md) · [METRICS](METRICS_HISTORY_through-813.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-813.md). [Manifest](audits/docs-archive-through-813.json).

Archive 899: [README](README_HISTORY_through-899.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-899.md) · [BACKLOG](BACKLOG_HISTORY_through-899.md) · [METRICS](METRICS_HISTORY_through-899.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-899.md). [Archive manifest](audits/docs-archive-through-899.json).

Archive 916: [README](README_HISTORY_through-916.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-916.md) · [BACKLOG](BACKLOG_HISTORY_through-916.md) · [METRICS](METRICS_HISTORY_through-916.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-916.md). [Archive manifest](audits/docs-archive-through-916.json).

Archive 929: [README](README_HISTORY_through-929.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-929.md) · [BACKLOG](BACKLOG_HISTORY_through-929.md) · [METRICS](METRICS_HISTORY_through-929.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-929.md). [Manifest](audits/docs-archive-through-929.json).

Archive 939: [README](README_HISTORY_through-939.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-939.md) · [BACKLOG](BACKLOG_HISTORY_through-939.md) · [METRICS](METRICS_HISTORY_through-939.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-939.md). [Manifest](audits/docs-archive-through-939.json).

Archive 947: [README](README_HISTORY_through-947.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-947.md) · [BACKLOG](BACKLOG_HISTORY_through-947.md) · [METRICS](METRICS_HISTORY_through-947.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-947.md). [Manifest](audits/docs-archive-through-947.json).

Archive 954: [README](README_HISTORY_through-954.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-954.md) · [BACKLOG](BACKLOG_HISTORY_through-954.md) · [METRICS](METRICS_HISTORY_through-954.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-954.md). [Manifest](audits/docs-archive-through-954.json).

Archive 959: [README](README_HISTORY_through-959.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-959.md) · [BACKLOG](BACKLOG_HISTORY_through-959.md) · [METRICS](METRICS_HISTORY_through-959.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-959.md). [Manifest](audits/docs-archive-through-959.json).

Archive 965: [README](README_HISTORY_through-965.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-965.md) · [BACKLOG](BACKLOG_HISTORY_through-965.md) · [METRICS](METRICS_HISTORY_through-965.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-965.md). [Manifest](audits/docs-archive-through-965.json).

Archive 971: [README](README_HISTORY_through-971.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-971.md) · [BACKLOG](BACKLOG_HISTORY_through-971.md) · [METRICS](METRICS_HISTORY_through-971.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-971.md). [Manifest](audits/docs-archive-through-971.json).

Archive 976: [README](README_HISTORY_through-976.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-976.md) · [BACKLOG](BACKLOG_HISTORY_through-976.md) · [METRICS](METRICS_HISTORY_through-976.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-976.md). [Manifest](audits/docs-archive-through-976.json).

Archive 981: [README](README_HISTORY_through-981.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-981.md) · [BACKLOG](BACKLOG_HISTORY_through-981.md) · [METRICS](METRICS_HISTORY_through-981.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-981.md). [Manifest](audits/docs-archive-through-981.json).

Archive 987: [README](README_HISTORY_through-987.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-987.md) · [BACKLOG](BACKLOG_HISTORY_through-987.md) · [METRICS](METRICS_HISTORY_through-987.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-987.md). [Manifest](audits/docs-archive-through-987.json).

Archive 992: [README](README_HISTORY_through-992.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-992.md) · [BACKLOG](BACKLOG_HISTORY_through-992.md) · [METRICS](METRICS_HISTORY_through-992.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-992.md). [Manifest](audits/docs-archive-through-992.json).
Future archives: run `python scripts/archive-verified-docs.py SOURCE_REV TARGET_REV MAIN_COMMIT MAIN_TREE` only after independently verified CI and Pages; update active links/handoff and run archive checks before publication.

Archive 999: [README](README_HISTORY_through-999.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-999.md) · [BACKLOG](BACKLOG_HISTORY_through-999.md) · [METRICS](METRICS_HISTORY_through-999.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-999.md). [Manifest](audits/docs-archive-through-999.json).

Archive 1006: [README](README_HISTORY_through-1006.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-1006.md) · [BACKLOG](BACKLOG_HISTORY_through-1006.md) · [METRICS](METRICS_HISTORY_through-1006.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-1006.md). [Manifest](audits/docs-archive-through-1006.json).
