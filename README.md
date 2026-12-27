# Voodoo Drink Library II

[Open the library](https://papasmurf0098.github.io/Voodoo-Dink-Library-II/) · iPhone-first offline restaurant-service catalog and study tool.

## Current release

Verified revision 1092: [PR287](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/287), 2,071 tests per zone, 368 exact paths. Chrome verified paired wording, spoken pairings and exact source reload. No physical device/disconnect test.

## Quick guide

- **Search:** names, prices, flavors, proof and exact questions (“How much does Gumbo Ya Ya cost?”, “Which cocktails contain lemon and orgeat?”). Small results preview names; zero two-group results offer separate counted groups and Back. Exact quoted words, separate primary/independent tasting and training. Jump to example topics; explicitly clear/restore one or two conflicting public filters. No allergen clearance.
- **Refine:** family/category, dish, flavor, strength evidence, menu status/section, corpus (all, recorded ingredients, training, primary/independent tasting). Seven dated program/weekday shortcuts accept exact spoken cost questions; no eligibility/service proof. Regular prices keep units, promotions separate; named multiple-placement questions show uniquely shared placement amounts without an overall ranking.
- **Profiles:** documented palate/expectation, pairings, strength/caveats; full stages/sources. Direct original-field comparison (ingredients, build/batch, ice/method or glass/garnish), direct price and reciprocal recorded/original ingredient jumps (next to a unique exact source match); modal source jumps protect fixed toolbar; original disclosure and individual field focus checkpoint before rapid reload. Saved label-check: blank checklist, not stock/proof.
- **Food:** recorded components, service, regular rates/portions and dated specials. Named component examples lead with wording-only scope, distinguish notes/originals, highlight exact source lines and land on named dish wording; no absence/allergen inference. Kids/sides/ordering/allergen guides: sources only. One/two dishes offer shared/separate pairings and reasons. “Which beers under $8 pair with Frenchmen Fried Oysters?” keeps exact regular placements; clear/restore budget explicitly. Tiny results preview exact names/rates.
- **Compare:** exact natural difference/compare-to questions; direct primary palate/aroma/body/finish and separately scoped independent review comparison, compact two-note tasting previews and recorded ingredient and exact two-drink wording lookup, and named dish pairing previews (stored selected reference survives missing optional menu), identity, palate, strength, recipe/price placements, exact original-build comparisons with one-click separate available source when a page is missing. Highlighted outcomes keep qualifiers. Higher/lower ABV/proof lands on source; general comparison keeps overview. Cheaper/more expensive compares same regular placements only; no different units, venue bottle or serving-size claim.
- **Study:** optional ten-card source-specific tasting, builds, ingredients, techniques, styles, food, price/strength. Pause/resume; no streaks/timers or silent checkpoint migration.
- **Original training:** exact build lines/PDFs with measures, garnish, ice/method; historical/current recipes separate.
- **Detailed workflows:** [Verified 999 guide and history](README_HISTORY_through-999.md), [research evidence](RESEARCH_AUDIT.md), [release notes](RELEASE_NOTES.md).

## Data, privacy and offline use

No accounts/keys/packages/telemetry/fees. Saved on-device; Restore merges unavailable IDs; shared links public. Blocked/unreadable storage never erased. Preserve `nightcap:v2:*` and backups.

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

No build step. CI checks Node22/America/New_York and Node24/UTC on PR/push, asserts zones. Verify exact tested tree, merge after CI, independently confirm Pages and live bytes. [Responsive QA fixture](tests/browser/layout.html): desktop CSS widths320/390/768 and heights568/720/844, label-covered effective targets, fixed modal chrome bounds/hit checks. Not physical-device/user behavior.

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
[Recovery](NEXT_SESSION_HISTORY_through-1046.md) · [Backlog](BACKLOG_HISTORY_through-1046.md) · [Metrics](METRICS_HISTORY_through-1046.md) · [Release](RELEASE_NOTES_HISTORY_through-1046.md).

[Archive 1051](README_HISTORY_through-1051.md). [Manifest](audits/docs-archive-through-1051.json).
[Recovery](NEXT_SESSION_HISTORY_through-1051.md) · [Backlog](BACKLOG_HISTORY_through-1051.md) · [Metrics](METRICS_HISTORY_through-1051.md) · [Release](RELEASE_NOTES_HISTORY_through-1051.md).

[Archive 1056](README_HISTORY_through-1056.md). [Manifest](audits/docs-archive-through-1056.json).
[Recovery](NEXT_SESSION_HISTORY_through-1056.md) · [Backlog](BACKLOG_HISTORY_through-1056.md) · [Metrics](METRICS_HISTORY_through-1056.md) · [Release](RELEASE_NOTES_HISTORY_through-1056.md).

[Archive 1061](README_HISTORY_through-1061.md). [Manifest](audits/docs-archive-through-1061.json).
[Recovery](NEXT_SESSION_HISTORY_through-1061.md) · [Backlog](BACKLOG_HISTORY_through-1061.md) · [Metrics](METRICS_HISTORY_through-1061.md) · [Release](RELEASE_NOTES_HISTORY_through-1061.md).

[Archive 1066](README_HISTORY_through-1066.md). [Manifest](audits/docs-archive-through-1066.json).
[Recovery](NEXT_SESSION_HISTORY_through-1066.md) · [Backlog](BACKLOG_HISTORY_through-1066.md) · [Metrics](METRICS_HISTORY_through-1066.md) · [Release](RELEASE_NOTES_HISTORY_through-1066.md).

[Archive 1071](README_HISTORY_through-1071.md). [Manifest](audits/docs-archive-through-1071.json).
[Recovery](NEXT_SESSION_HISTORY_through-1071.md) · [Backlog](BACKLOG_HISTORY_through-1071.md) · [Metrics](METRICS_HISTORY_through-1071.md) · [Release](RELEASE_NOTES_HISTORY_through-1071.md).

Verified 1076 archives: [README.md](README_HISTORY_through-1076.md) · [NEXT_SESSION.md](NEXT_SESSION_HISTORY_through-1076.md) · [BACKLOG.md](BACKLOG_HISTORY_through-1076.md) · [METRICS.md](METRICS_HISTORY_through-1076.md) · [RELEASE_NOTES.md](RELEASE_NOTES_HISTORY_through-1076.md) · [Manifest](audits/docs-archive-through-1076.json).

Verified 1082 archives: [README.md](README_HISTORY_through-1082.md) · [NEXT_SESSION.md](NEXT_SESSION_HISTORY_through-1082.md) · [BACKLOG.md](BACKLOG_HISTORY_through-1082.md) · [METRICS.md](METRICS_HISTORY_through-1082.md) · [RELEASE_NOTES.md](RELEASE_NOTES_HISTORY_through-1082.md) · [Manifest](audits/docs-archive-through-1082.json).

Verified 1087 archives: [README.md](README_HISTORY_through-1087.md) · [NEXT_SESSION.md](NEXT_SESSION_HISTORY_through-1087.md) · [BACKLOG.md](BACKLOG_HISTORY_through-1087.md) · [METRICS.md](METRICS_HISTORY_through-1087.md) · [RELEASE_NOTES.md](RELEASE_NOTES_HISTORY_through-1087.md) · [Manifest](audits/docs-archive-through-1087.json).

Verified 1092 archives: [README.md](README_HISTORY_through-1092.md) · [NEXT_SESSION.md](NEXT_SESSION_HISTORY_through-1092.md) · [BACKLOG.md](BACKLOG_HISTORY_through-1092.md) · [METRICS.md](METRICS_HISTORY_through-1092.md) · [RELEASE_NOTES.md](RELEASE_NOTES_HISTORY_through-1092.md) · [Manifest](audits/docs-archive-through-1092.json).
