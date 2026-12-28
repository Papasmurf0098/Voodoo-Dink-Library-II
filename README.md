# Voodoo Drink Library II

[Open the library](https://papasmurf0098.github.io/Voodoo-Dink-Library-II/) · iPhone-first offline restaurant-service catalog and study tool.

## Current release

Verified revision 1209: [PR305](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/305), 2,423 tests per zone, 478 exact paths. Live simulated Compact/reload workflows; actual device/disconnect unverified.

## Quick guide

- **Search:** names, prices, flavors, proof and exact questions. Small results preview names; zero matches offer counts and Back. Exact quotes, primary/independent taste and training. Short names: choose exact drinks/dishes without guessing; two names require two choices. Choose another name returns with filters. Search examples cover this. Clear/restore conflicting filters explicitly; no allergen clearance. Availability questions give dated menu evidence, not stock.
- **Refine:** family/category, dish, flavor, strength evidence, menu status/section, corpus (all, recorded ingredients, training, primary/independent tasting). Seven dated program/weekday shortcuts answer recorded cost only. Regular prices retain units and separate promotions; compare shared placements without ranking.
- **Profiles:** documented palate/expectation, pairings, strength/caveats; full stages/sources. Direct original fields, prices and exact reciprocal ingredient jumps; fixed toolbar and disclosure/field focus survive reload. Saved label-check: blank checklist, not stock/proof.
- **Food:** recorded components, service, regular rates/portions and dated specials. Named components highlight exact wording and source; no absence/allergen inference. Kids/sides/ordering/allergen guides: sources only. Choose one/two exact dishes. No shared match? When available, separate menu-listed options keep family/budget; local name search for large lists; jump between dish groups when shown. Compact cards: reasons on demand, prices/palate/cautions visible. Optional separate price scan is not a budget. Budget: recorded regular placements; clear/restore explicitly.
- **Compare:** exact identity, tasting stages, independent samples, scoped strength, recipes, ingredients, regular prices and dish pairing. Numeric/price comparisons retain source and unit, never infer actual venue strength, stock or portion. Exact original fields and pairing scopes remain separate.
- **Study:** source-specific ten-card or exact named two-drink practice. Study action beside exact references. Answers hidden until reveal; inspect and reload resumes the card. Pause/resume without streaks or timers.
- **Original training:** exact build lines/PDFs with measures, garnish, ice/method; historical/current recipes separate.
- **Detailed workflows:** [Verified 999 guide and history](README_HISTORY_through-999.md), [research evidence](RESEARCH_AUDIT.md), [release notes](RELEASE_NOTES.md).

## Data, privacy and offline use

No accounts/keys/packages/telemetry/fees. Saved on-device; Restore merges unavailable IDs; shared links public. Blocked/unreadable storage never erased. Preserve `nightcap:v2:*` and backups.

Pinned bytes verified; menu loads later. Check/repair offline files; manual 25-PDF pack (14 MB maximum, stop/retry/readback) or individual saves. Close tabs and reopen on update/mismatch. Bump APP_REVISION then regenerate hashes. Storage evictable; physical phone/touch/VoiceOver/disconnection unverified.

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

[Complete verified archive provenance index](audits/docs-archive-index.json).

[Next session](NEXT_SESSION.md) · [Release notes](RELEASE_NOTES.md) · [Research audit](RESEARCH_AUDIT.md) · [Metrics](METRICS.md) · [Backlog](BACKLOG.md) · [Architecture](architecture.md) · [Original README history](README_HISTORY_2026-12-24.md) · [Archives through 121](CHECKPOINT_HISTORY_001-121.md).

**499**: [Guide](README_HISTORY_through-499.md); [Handoff](NEXT_SESSION_HISTORY_through-499.md); [Backlog](BACKLOG_HISTORY_through-499.md); [Metrics](METRICS_HISTORY_through-499.md); [Notes](RELEASE_NOTES_HISTORY_through-499.md). [Manifest](audits/docs-archive-through-499.json).

**635**: [Guide](README_HISTORY_through-635.md); [Handoff](NEXT_SESSION_HISTORY_through-635.md); [Backlog](BACKLOG_HISTORY_through-635.md); [Metrics](METRICS_HISTORY_through-635.md); [Notes](RELEASE_NOTES_HISTORY_through-635.md). [Manifest](audits/docs-archive-through-635.json).

**710**: [Guide](README_HISTORY_through-710.md); [Handoff](NEXT_SESSION_HISTORY_through-710.md); [Backlog](BACKLOG_HISTORY_through-710.md); [Metrics](METRICS_HISTORY_through-710.md); [Notes](RELEASE_NOTES_HISTORY_through-710.md). [Manifest](audits/docs-archive-through-710.json).

**813**: [Guide](README_HISTORY_through-813.md); [Handoff](NEXT_SESSION_HISTORY_through-813.md); [Backlog](BACKLOG_HISTORY_through-813.md); [Metrics](METRICS_HISTORY_through-813.md); [Notes](RELEASE_NOTES_HISTORY_through-813.md). [Manifest](audits/docs-archive-through-813.json).

**899**: [Guide](README_HISTORY_through-899.md); [Handoff](NEXT_SESSION_HISTORY_through-899.md); [Backlog](BACKLOG_HISTORY_through-899.md); [Metrics](METRICS_HISTORY_through-899.md); [Notes](RELEASE_NOTES_HISTORY_through-899.md). [Manifest](audits/docs-archive-through-899.json).

**916**: [Guide](README_HISTORY_through-916.md); [Handoff](NEXT_SESSION_HISTORY_through-916.md); [Backlog](BACKLOG_HISTORY_through-916.md); [Metrics](METRICS_HISTORY_through-916.md); [Notes](RELEASE_NOTES_HISTORY_through-916.md). [Manifest](audits/docs-archive-through-916.json).

**929**: [Guide](README_HISTORY_through-929.md); [Handoff](NEXT_SESSION_HISTORY_through-929.md); [Backlog](BACKLOG_HISTORY_through-929.md); [Metrics](METRICS_HISTORY_through-929.md); [Notes](RELEASE_NOTES_HISTORY_through-929.md). [Manifest](audits/docs-archive-through-929.json).

**939**: [Guide](README_HISTORY_through-939.md); [Handoff](NEXT_SESSION_HISTORY_through-939.md); [Backlog](BACKLOG_HISTORY_through-939.md); [Metrics](METRICS_HISTORY_through-939.md); [Notes](RELEASE_NOTES_HISTORY_through-939.md). [Manifest](audits/docs-archive-through-939.json).

**947**: [Guide](README_HISTORY_through-947.md); [Handoff](NEXT_SESSION_HISTORY_through-947.md); [Backlog](BACKLOG_HISTORY_through-947.md); [Metrics](METRICS_HISTORY_through-947.md); [Notes](RELEASE_NOTES_HISTORY_through-947.md). [Manifest](audits/docs-archive-through-947.json).

**954**: [Guide](README_HISTORY_through-954.md); [Handoff](NEXT_SESSION_HISTORY_through-954.md); [Backlog](BACKLOG_HISTORY_through-954.md); [Metrics](METRICS_HISTORY_through-954.md); [Notes](RELEASE_NOTES_HISTORY_through-954.md). [Manifest](audits/docs-archive-through-954.json).

**959**: [Guide](README_HISTORY_through-959.md); [Handoff](NEXT_SESSION_HISTORY_through-959.md); [Backlog](BACKLOG_HISTORY_through-959.md); [Metrics](METRICS_HISTORY_through-959.md); [Notes](RELEASE_NOTES_HISTORY_through-959.md). [Manifest](audits/docs-archive-through-959.json).

**965**: [Guide](README_HISTORY_through-965.md); [Handoff](NEXT_SESSION_HISTORY_through-965.md); [Backlog](BACKLOG_HISTORY_through-965.md); [Metrics](METRICS_HISTORY_through-965.md); [Notes](RELEASE_NOTES_HISTORY_through-965.md). [Manifest](audits/docs-archive-through-965.json).

**971**: [Guide](README_HISTORY_through-971.md); [Handoff](NEXT_SESSION_HISTORY_through-971.md); [Backlog](BACKLOG_HISTORY_through-971.md); [Metrics](METRICS_HISTORY_through-971.md); [Notes](RELEASE_NOTES_HISTORY_through-971.md). [Manifest](audits/docs-archive-through-971.json).

**976**: [Guide](README_HISTORY_through-976.md); [Handoff](NEXT_SESSION_HISTORY_through-976.md); [Backlog](BACKLOG_HISTORY_through-976.md); [Metrics](METRICS_HISTORY_through-976.md); [Notes](RELEASE_NOTES_HISTORY_through-976.md). [Manifest](audits/docs-archive-through-976.json).

**981**: [Guide](README_HISTORY_through-981.md); [Handoff](NEXT_SESSION_HISTORY_through-981.md); [Backlog](BACKLOG_HISTORY_through-981.md); [Metrics](METRICS_HISTORY_through-981.md); [Notes](RELEASE_NOTES_HISTORY_through-981.md). [Manifest](audits/docs-archive-through-981.json).

**987**: [Guide](README_HISTORY_through-987.md); [Handoff](NEXT_SESSION_HISTORY_through-987.md); [Backlog](BACKLOG_HISTORY_through-987.md); [Metrics](METRICS_HISTORY_through-987.md); [Notes](RELEASE_NOTES_HISTORY_through-987.md). [Manifest](audits/docs-archive-through-987.json).

Archive 992: [README](README_HISTORY_through-992.md); [NEXT_SESSION](NEXT_SESSION_HISTORY_through-992.md); [BACKLOG](BACKLOG_HISTORY_through-992.md); [METRICS](METRICS_HISTORY_through-992.md); [RELEASE_NOTES](RELEASE_NOTES_HISTORY_through-992.md). [Manifest](audits/docs-archive-through-992.json).
Future archives: run `python scripts/archive-verified-docs.py SOURCE_REV TARGET_REV MAIN_COMMIT MAIN_TREE` only after independently verified CI and Pages; update active links/handoff and run archive checks before publication.

**999**: [Guide](README_HISTORY_through-999.md); [Handoff](NEXT_SESSION_HISTORY_through-999.md); [Backlog](BACKLOG_HISTORY_through-999.md); [Metrics](METRICS_HISTORY_through-999.md); [Notes](RELEASE_NOTES_HISTORY_through-999.md). [Manifest](audits/docs-archive-through-999.json).

**1006**: [Guide](README_HISTORY_through-1006.md); [Handoff](NEXT_SESSION_HISTORY_through-1006.md); [Backlog](BACKLOG_HISTORY_through-1006.md); [Metrics](METRICS_HISTORY_through-1006.md); [Notes](RELEASE_NOTES_HISTORY_through-1006.md). [Manifest](audits/docs-archive-through-1006.json).

**1012**: [Guide](README_HISTORY_through-1012.md); [Handoff](NEXT_SESSION_HISTORY_through-1012.md); [Backlog](BACKLOG_HISTORY_through-1012.md); [Metrics](METRICS_HISTORY_through-1012.md); [Notes](RELEASE_NOTES_HISTORY_through-1012.md). [Manifest](audits/docs-archive-through-1012.json).

**1018**: [Guide](README_HISTORY_through-1018.md); [Handoff](NEXT_SESSION_HISTORY_through-1018.md); [Backlog](BACKLOG_HISTORY_through-1018.md); [Metrics](METRICS_HISTORY_through-1018.md); [Notes](RELEASE_NOTES_HISTORY_through-1018.md). [Manifest](audits/docs-archive-through-1018.json).

**1024**: [Guide](README_HISTORY_through-1024.md); [Handoff](NEXT_SESSION_HISTORY_through-1024.md); [Backlog](BACKLOG_HISTORY_through-1024.md); [Metrics](METRICS_HISTORY_through-1024.md); [Notes](RELEASE_NOTES_HISTORY_through-1024.md). [Manifest](audits/docs-archive-through-1024.json).

**1030**: [Guide](README_HISTORY_through-1030.md); [Handoff](NEXT_SESSION_HISTORY_through-1030.md); [Backlog](BACKLOG_HISTORY_through-1030.md); [Metrics](METRICS_HISTORY_through-1030.md); [Notes](RELEASE_NOTES_HISTORY_through-1030.md). [Manifest](audits/docs-archive-through-1030.json).

**1035**: [Guide](README_HISTORY_through-1035.md); [Handoff](NEXT_SESSION_HISTORY_through-1035.md); [Backlog](BACKLOG_HISTORY_through-1035.md); [Metrics](METRICS_HISTORY_through-1035.md); [Notes](RELEASE_NOTES_HISTORY_through-1035.md). [Manifest](audits/docs-archive-through-1035.json).

**1041**: [Guide](README_HISTORY_through-1041.md); [Handoff](NEXT_SESSION_HISTORY_through-1041.md); [Backlog](BACKLOG_HISTORY_through-1041.md); [Metrics](METRICS_HISTORY_through-1041.md); [Notes](RELEASE_NOTES_HISTORY_through-1041.md). [Manifest](audits/docs-archive-through-1041.json).
[Archive 1046](README_HISTORY_through-1046.md). [Manifest](audits/docs-archive-through-1046.json).
[Recovery](NEXT_SESSION_HISTORY_through-1046.md); [Backlog](BACKLOG_HISTORY_through-1046.md); [Metrics](METRICS_HISTORY_through-1046.md); [Release](RELEASE_NOTES_HISTORY_through-1046.md).
[Archive 1051](README_HISTORY_through-1051.md). [Manifest](audits/docs-archive-through-1051.json).
[Recovery](NEXT_SESSION_HISTORY_through-1051.md); [Backlog](BACKLOG_HISTORY_through-1051.md); [Metrics](METRICS_HISTORY_through-1051.md); [Release](RELEASE_NOTES_HISTORY_through-1051.md).
[Archive 1056](README_HISTORY_through-1056.md). [Manifest](audits/docs-archive-through-1056.json).
[Recovery](NEXT_SESSION_HISTORY_through-1056.md); [Backlog](BACKLOG_HISTORY_through-1056.md); [Metrics](METRICS_HISTORY_through-1056.md); [Release](RELEASE_NOTES_HISTORY_through-1056.md).
[Archive 1061](README_HISTORY_through-1061.md). [Manifest](audits/docs-archive-through-1061.json).
[Recovery](NEXT_SESSION_HISTORY_through-1061.md); [Backlog](BACKLOG_HISTORY_through-1061.md); [Metrics](METRICS_HISTORY_through-1061.md); [Release](RELEASE_NOTES_HISTORY_through-1061.md).
[Archive 1066](README_HISTORY_through-1066.md). [Manifest](audits/docs-archive-through-1066.json).
[Recovery](NEXT_SESSION_HISTORY_through-1066.md); [Backlog](BACKLOG_HISTORY_through-1066.md); [Metrics](METRICS_HISTORY_through-1066.md); [Release](RELEASE_NOTES_HISTORY_through-1066.md).
[Archive 1071](README_HISTORY_through-1071.md). [Manifest](audits/docs-archive-through-1071.json).
[Recovery](NEXT_SESSION_HISTORY_through-1071.md); [Backlog](BACKLOG_HISTORY_through-1071.md); [Metrics](METRICS_HISTORY_through-1071.md); [Release](RELEASE_NOTES_HISTORY_through-1071.md).

**1076**: [Guide](README_HISTORY_through-1076.md); [Handoff](NEXT_SESSION_HISTORY_through-1076.md); [Backlog](BACKLOG_HISTORY_through-1076.md); [Metrics](METRICS_HISTORY_through-1076.md); [Notes](RELEASE_NOTES_HISTORY_through-1076.md); [Manifest](audits/docs-archive-through-1076.json).

**1082**: [Guide](README_HISTORY_through-1082.md); [Handoff](NEXT_SESSION_HISTORY_through-1082.md); [Backlog](BACKLOG_HISTORY_through-1082.md); [Metrics](METRICS_HISTORY_through-1082.md); [Notes](RELEASE_NOTES_HISTORY_through-1082.md); [Manifest](audits/docs-archive-through-1082.json).

**1087**: [Guide](README_HISTORY_through-1087.md); [Handoff](NEXT_SESSION_HISTORY_through-1087.md); [Backlog](BACKLOG_HISTORY_through-1087.md); [Metrics](METRICS_HISTORY_through-1087.md); [Notes](RELEASE_NOTES_HISTORY_through-1087.md); [Manifest](audits/docs-archive-through-1087.json).

**1092**: [Guide](README_HISTORY_through-1092.md); [Handoff](NEXT_SESSION_HISTORY_through-1092.md); [Backlog](BACKLOG_HISTORY_through-1092.md); [Metrics](METRICS_HISTORY_through-1092.md); [Notes](RELEASE_NOTES_HISTORY_through-1092.md); [Manifest](audits/docs-archive-through-1092.json).

**1102**: [Guide](README_HISTORY_through-1102.md); [Handoff](NEXT_SESSION_HISTORY_through-1102.md); [Backlog](BACKLOG_HISTORY_through-1102.md); [Metrics](METRICS_HISTORY_through-1102.md); [Notes](RELEASE_NOTES_HISTORY_through-1102.md); [Manifest](audits/docs-archive-through-1102.json).

**1107**: [Guide](README_HISTORY_through-1107.md); [Handoff](NEXT_SESSION_HISTORY_through-1107.md); [Backlog](BACKLOG_HISTORY_through-1107.md); [Metrics](METRICS_HISTORY_through-1107.md); [Notes](RELEASE_NOTES_HISTORY_through-1107.md). [Manifest](audits/docs-archive-through-1107.json).

**1112**: [Guide](README_HISTORY_through-1112.md); [Handoff](NEXT_SESSION_HISTORY_through-1112.md); [Backlog](BACKLOG_HISTORY_through-1112.md); [Metrics](METRICS_HISTORY_through-1112.md); [Notes](RELEASE_NOTES_HISTORY_through-1112.md). [Manifest](audits/docs-archive-through-1112.json).

**1117**: [Guide](README_HISTORY_through-1117.md); [Handoff](NEXT_SESSION_HISTORY_through-1117.md); [Backlog](BACKLOG_HISTORY_through-1117.md); [Metrics](METRICS_HISTORY_through-1117.md); [Notes](RELEASE_NOTES_HISTORY_through-1117.md). [Manifest](audits/docs-archive-through-1117.json).

**1122**: [Guide](README_HISTORY_through-1122.md); [Handoff](NEXT_SESSION_HISTORY_through-1122.md); [Backlog](BACKLOG_HISTORY_through-1122.md); [Metrics](METRICS_HISTORY_through-1122.md); [Notes](RELEASE_NOTES_HISTORY_through-1122.md). [Manifest](audits/docs-archive-through-1122.json).

**1127**: [Guide](README_HISTORY_through-1127.md); [Handoff](NEXT_SESSION_HISTORY_through-1127.md); [Backlog](BACKLOG_HISTORY_through-1127.md); [Metrics](METRICS_HISTORY_through-1127.md); [Notes](RELEASE_NOTES_HISTORY_through-1127.md). [Manifest](audits/docs-archive-through-1127.json).

**1133**: [Guide](README_HISTORY_through-1133.md); [Handoff](NEXT_SESSION_HISTORY_through-1133.md); [Backlog](BACKLOG_HISTORY_through-1133.md); [Metrics](METRICS_HISTORY_through-1133.md); [Notes](RELEASE_NOTES_HISTORY_through-1133.md). [Manifest](audits/docs-archive-through-1133.json).

**1138**: [Guide](README_HISTORY_through-1138.md); [Handoff](NEXT_SESSION_HISTORY_through-1138.md); [Backlog](BACKLOG_HISTORY_through-1138.md); [Metrics](METRICS_HISTORY_through-1138.md); [Notes](RELEASE_NOTES_HISTORY_through-1138.md). [Manifest](audits/docs-archive-through-1138.json).

**1146**: [Guide](README_HISTORY_through-1146.md); [Handoff](NEXT_SESSION_HISTORY_through-1146.md); [Backlog](BACKLOG_HISTORY_through-1146.md); [Metrics](METRICS_HISTORY_through-1146.md); [Notes](RELEASE_NOTES_HISTORY_through-1146.md). [Manifest](audits/docs-archive-through-1146.json).

**1152**: [Guide](README_HISTORY_through-1152.md); [Handoff](NEXT_SESSION_HISTORY_through-1152.md); [Backlog](BACKLOG_HISTORY_through-1152.md); [Metrics](METRICS_HISTORY_through-1152.md); [Notes](RELEASE_NOTES_HISTORY_through-1152.md). [Manifest](audits/docs-archive-through-1152.json).

**1158**: [Guide](README_HISTORY_through-1158.md); [Handoff](NEXT_SESSION_HISTORY_through-1158.md); [Backlog](BACKLOG_HISTORY_through-1158.md); [Metrics](METRICS_HISTORY_through-1158.md); [Notes](RELEASE_NOTES_HISTORY_through-1158.md). [Manifest](audits/docs-archive-through-1158.json).

**1166**: [Guide](README_HISTORY_through-1166.md); [Handoff](NEXT_SESSION_HISTORY_through-1166.md); [Backlog](BACKLOG_HISTORY_through-1166.md); [Metrics](METRICS_HISTORY_through-1166.md); [Notes](RELEASE_NOTES_HISTORY_through-1166.md). [Manifest](audits/docs-archive-through-1166.json).

**1175**: [Guide](README_HISTORY_through-1175.md); [Handoff](NEXT_SESSION_HISTORY_through-1175.md); [Backlog](BACKLOG_HISTORY_through-1175.md); [Metrics](METRICS_HISTORY_through-1175.md); [Notes](RELEASE_NOTES_HISTORY_through-1175.md). [Manifest](audits/docs-archive-through-1175.json).

**1183**: [Guide](README_HISTORY_through-1183.md); [Handoff](NEXT_SESSION_HISTORY_through-1183.md); [Backlog](BACKLOG_HISTORY_through-1183.md); [Metrics](METRICS_HISTORY_through-1183.md); [Notes](RELEASE_NOTES_HISTORY_through-1183.md). [Manifest](audits/docs-archive-through-1183.json).

**1194**: [Guide](README_HISTORY_through-1194.md); [Handoff](NEXT_SESSION_HISTORY_through-1194.md); [Backlog](BACKLOG_HISTORY_through-1194.md); [Metrics](METRICS_HISTORY_through-1194.md); [Notes](RELEASE_NOTES_HISTORY_through-1194.md). [Manifest](audits/docs-archive-through-1194.json).

**1200**: [Guide](README_HISTORY_through-1200.md); [Handoff](NEXT_SESSION_HISTORY_through-1200.md); [Backlog](BACKLOG_HISTORY_through-1200.md); [Metrics](METRICS_HISTORY_through-1200.md); [Notes](RELEASE_NOTES_HISTORY_through-1200.md). [Manifest](audits/docs-archive-through-1200.json).

**1209**: [Guide](README_HISTORY_through-1209.md); [Handoff](NEXT_SESSION_HISTORY_through-1209.md); [Backlog](BACKLOG_HISTORY_through-1209.md); [Metrics](METRICS_HISTORY_through-1209.md); [Notes](RELEASE_NOTES_HISTORY_through-1209.md). [Manifest](audits/docs-archive-through-1209.json).
