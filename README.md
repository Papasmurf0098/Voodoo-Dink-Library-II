# Voodoo Drink Library II

[Open the library](https://papasmurf0098.github.io/Voodoo-Dink-Library-II/) · iPhone-first offline restaurant-service catalog and study tool.

## Current release

Verified revision 1046: [PR278](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/278), 1,970 tests per zone, 320 exact files. Two-filter recovery cuts two actions to one and restores prior selection; desktop simulation, no physical phone/disconnect test.

## Quick guide

- **Search:** names, price, flavor, proof or questions such as “How much does Gumbo Ya Ya cost?” and “Which cocktails contain lemon and orgeat?” and “Which bourbons have vanilla on the palate?”. Small exact results preview names. Zero two-group results offer separate counted single-group searches; Back restores the question. Quoted words match exactly; primary/independent tastes and training ingredients stay separate. Jump directly to any example topic. One or two uniquely conflicting public filters can be cleared and restored explicitly. No allergen clearance.
- **Refine:** family/category, dish, flavor, strength evidence, menu status/section, corpus (all, recorded ingredients, training, primary/independent tasting). Seven dated program/weekday shortcuts accept exact spoken cost questions; no eligibility/service proof. Regular prices keep units, promotions separate.
- **Profiles:** service brief: documented palate/expectation, pairings, strength and caveats; full stages and conditional sources remain. Priced profiles link directly to recorded menu price. Saved label-check group: blank inspection checklist, not stock/proof confirmation.
- **Food:** named components, service, regular price/portion or dated special. Kids/sides/ordering/allergen guides are source references only. One/two dishes show shared/separate suggestions and reasons. Ask “Which beers under $8 pair with Frenchmen Fried Oysters?” for recorded regular placement matches, or name two dishes for shared options; clear only a restrictive budget and restore it explicitly. One/two singly priced matches preview exact names/rates. Exact returns retain context.
- **Compare:** identity, palate, strength, recipe/price placements, training and evidence. Highlighted exact comparison outcomes preserve source qualifications. Higher/lower ABV and proof questions land on strength references; general comparisons keep overview. “Which is cheaper/more expensive: Bellini or Aperol Spritz?” compares matching regular placements only; never rank differing units/multiple placements. No venue bottle or serving-size claim.
- **Study:** optional ten-card source-specific tasting, builds, ingredients, techniques, styles, food, price/strength. Pause/resume; no streaks/timers or silent checkpoint migration.
- **Original training:** exact build lines/PDFs with measures, garnish, ice/method; historical/current recipes separate.
- **Detailed workflows:** [Verified 999 guide and history](README_HISTORY_through-999.md), [research evidence](RESEARCH_AUDIT.md), [release notes](RELEASE_NOTES.md).

## Data, privacy and offline use

No accounts, keys, runtime packages, telemetry or fees. Saved data stays on-device; Restore merges, retains unavailable IDs. Shared links public only. Blocked/unreadable storage never erased. Preserve `nightcap:v2:*` and backups.

Pinned bytes verified; optional menu loads later. Check offline files for cache/repair. Verified core/menu enables manual 25-PDF pack (14 MB maximum, stop/retry/readback) or individual saves. Close tabs and reopen on update/mismatch. Bump APP_REVISION then regenerate hashes. Storage evictable; physical phone/touch/VoiceOver/disconnection unverified.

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

Archive 1012: [README](README_HISTORY_through-1012.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-1012.md) · [BACKLOG](BACKLOG_HISTORY_through-1012.md) · [METRICS](METRICS_HISTORY_through-1012.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-1012.md). [Manifest](audits/docs-archive-through-1012.json).

Archive 1018: [README](README_HISTORY_through-1018.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-1018.md) · [BACKLOG](BACKLOG_HISTORY_through-1018.md) · [METRICS](METRICS_HISTORY_through-1018.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-1018.md). [Manifest](audits/docs-archive-through-1018.json).

Archive 1024: [README](README_HISTORY_through-1024.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-1024.md) · [BACKLOG](BACKLOG_HISTORY_through-1024.md) · [METRICS](METRICS_HISTORY_through-1024.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-1024.md). [Manifest](audits/docs-archive-through-1024.json).

Archive 1030: [README](README_HISTORY_through-1030.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-1030.md) · [BACKLOG](BACKLOG_HISTORY_through-1030.md) · [METRICS](METRICS_HISTORY_through-1030.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-1030.md). [Manifest](audits/docs-archive-through-1030.json).

Archive 1035: [README](README_HISTORY_through-1035.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-1035.md) · [BACKLOG](BACKLOG_HISTORY_through-1035.md) · [METRICS](METRICS_HISTORY_through-1035.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-1035.md). [Manifest](audits/docs-archive-through-1035.json).

Archive 1041: [README](README_HISTORY_through-1041.md) · [NEXT_SESSION](NEXT_SESSION_HISTORY_through-1041.md) · [BACKLOG](BACKLOG_HISTORY_through-1041.md) · [METRICS](METRICS_HISTORY_through-1041.md) · [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-1041.md). [Manifest](audits/docs-archive-through-1041.json).

[Archive 1046](README_HISTORY_through-1046.md). [Manifest](audits/docs-archive-through-1046.json).
[Recovery archive](NEXT_SESSION_HISTORY_through-1046.md) · [Backlog archive](BACKLOG_HISTORY_through-1046.md) · [Metrics archive](METRICS_HISTORY_through-1046.md) · [Release archive](RELEASE_NOTES_HISTORY_through-1046.md).
