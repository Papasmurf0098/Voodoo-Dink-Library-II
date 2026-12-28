# Voodoo Drink Library II

[Open the library](https://papasmurf0098.github.io/Voodoo-Dink-Library-II/) · iPhone-first offline restaurant-service catalog and study tool.

## Current release

Verified revision 1382: [PR328](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/328), 2,785 tests/zone, 610 exact paths. Chrome320×568/200% exact strength/stage recovery and shorter meal-pair action; physical device unverified.

## Quick guide

- **Search:** names, prices, flavor, proof, words, primary/independent taste and training. Exact names keep filters; zero matches count/Back; not stock/allergen clearance.
- **Refine:** family/category, dish, flavor, strength evidence, menu status/section, corpus. Dated program/weekday costs; regular budgets exclude promotions. “List” matches recorded words, not allergen verification. Remove price, keep scope. Compare recorded amounts by placement: same dated menu placement and unit, no overall rank. Cheapest/most expensive by family/section; open table ranks shared reviewed options.
- **Profiles:** documented palate/expectation, pairings, strength/caveats; stages/sources. Field/price/ingredient jumps; reload focus; label-check, not stock/proof.
- **Food:** components, service, regular rates/portions, dated specials. Exact wording only, not allergen clearance. Meal budgets/list wording; remove only price. Kids/sides/ordering/allergen source guides. Choose one/two dishes. NA menu designation, not verified alcohol content. No shared match? Separate menu-listed options retain family/budget; name search and jump between dish groups. Compact cards: reasons on demand. Optional separate price scan is not a budget; Show prices opens the list. First recorded price/Back to price controls jump; beyond preview, first recorded price reveals only enough. Clear/restore regular budget.
- **Compare:** exact identities, tasting stages, independent samples, strength, recipes, ingredients, prices, pairings. Keep sources/units; never infer venue strength, stock or portion. Separate build fields and pairing scopes.
- **Study:** source-specific ten-card/exact two-drink rounds. Study action beside references. Reveal answers; inspect/reload resumes exact card. Pause/resume, no streaks/timers.
- **Training:** exact PDFs/lines, measures, garnish, ice/method; versions separate.
- **Detailed workflows:** [Verified 999 guide and history](README_HISTORY_through-999.md), [research evidence](RESEARCH_AUDIT.md), [release notes](RELEASE_NOTES.md).

## Data, privacy and offline use

No accounts/keys/packages/telemetry/fees. Saved locally; Restore merges IDs; public links. Preserve blocked/unreadable storage and `nightcap:v2:*`/backups.

Pinned bytes; menu loads later. Offline repair, manual 25-PDF pack (14 MB), individual saves; storage evictable. Close/reopen tabs after updates. Physical phone/touch/VoiceOver/offline unverified.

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

No build. CI Node22/NY, Node24/UTC; merge exact tested tree, verify Pages bytes. [Responsive QA fixture](tests/browser/layout.html): CSS320/390/768×568/720/844, targets/modals; no physical-device test.

Core: `data/drinks.json` = `drinks.json`; `data/food.json`, `audits/` menu/ledgers; `js/` search/routes/storage; `assets/build-sheets/` originals; `styles.css`, `sw.js`, `tests/`. [architecture](architecture.md).

**Do not regenerate the active catalog from the legacy DOCX parser.** Inputs/prior values are provenance; reviewed catalog is authoritative. Keep stable IDs/links and identical catalog copies. No invented flavor or producer-as-venue-bottle verification.

## Development records

[Complete verified archive provenance index](audits/docs-archive-index.json).

[Next session](NEXT_SESSION.md) · [Release notes](RELEASE_NOTES.md) · [Research audit](RESEARCH_AUDIT.md) · [Metrics](METRICS.md) · [Backlog](BACKLOG.md) · [Architecture](architecture.md) · [Original README history](README_HISTORY_2026-12-24.md) · [Archives through 121](CHECKPOINT_HISTORY_001-121.md).
Archive key: G guide, H handoff, B backlog, M metrics, N notes.

- 499: [G](README_HISTORY_through-499.md) [H](NEXT_SESSION_HISTORY_through-499.md) [B](BACKLOG_HISTORY_through-499.md) [M](METRICS_HISTORY_through-499.md) [N](RELEASE_NOTES_HISTORY_through-499.md).
- 635: [G](README_HISTORY_through-635.md) [H](NEXT_SESSION_HISTORY_through-635.md) [B](BACKLOG_HISTORY_through-635.md) [M](METRICS_HISTORY_through-635.md) [N](RELEASE_NOTES_HISTORY_through-635.md).
- 710: [G](README_HISTORY_through-710.md) [H](NEXT_SESSION_HISTORY_through-710.md) [B](BACKLOG_HISTORY_through-710.md) [M](METRICS_HISTORY_through-710.md) [N](RELEASE_NOTES_HISTORY_through-710.md).
- 813: [G](README_HISTORY_through-813.md) [H](NEXT_SESSION_HISTORY_through-813.md) [B](BACKLOG_HISTORY_through-813.md) [M](METRICS_HISTORY_through-813.md) [N](RELEASE_NOTES_HISTORY_through-813.md).
- 899: [G](README_HISTORY_through-899.md) [H](NEXT_SESSION_HISTORY_through-899.md) [B](BACKLOG_HISTORY_through-899.md) [M](METRICS_HISTORY_through-899.md) [N](RELEASE_NOTES_HISTORY_through-899.md).
- 916: [G](README_HISTORY_through-916.md) [H](NEXT_SESSION_HISTORY_through-916.md) [B](BACKLOG_HISTORY_through-916.md) [M](METRICS_HISTORY_through-916.md) [N](RELEASE_NOTES_HISTORY_through-916.md).
- 929: [G](README_HISTORY_through-929.md) [H](NEXT_SESSION_HISTORY_through-929.md) [B](BACKLOG_HISTORY_through-929.md) [M](METRICS_HISTORY_through-929.md) [N](RELEASE_NOTES_HISTORY_through-929.md).
- 939: [G](README_HISTORY_through-939.md) [H](NEXT_SESSION_HISTORY_through-939.md) [B](BACKLOG_HISTORY_through-939.md) [M](METRICS_HISTORY_through-939.md) [N](RELEASE_NOTES_HISTORY_through-939.md).
- 947: [G](README_HISTORY_through-947.md) [H](NEXT_SESSION_HISTORY_through-947.md) [B](BACKLOG_HISTORY_through-947.md) [M](METRICS_HISTORY_through-947.md) [N](RELEASE_NOTES_HISTORY_through-947.md).
- 954: [G](README_HISTORY_through-954.md) [H](NEXT_SESSION_HISTORY_through-954.md) [B](BACKLOG_HISTORY_through-954.md) [M](METRICS_HISTORY_through-954.md) [N](RELEASE_NOTES_HISTORY_through-954.md).
- 959: [G](README_HISTORY_through-959.md) [H](NEXT_SESSION_HISTORY_through-959.md) [B](BACKLOG_HISTORY_through-959.md) [M](METRICS_HISTORY_through-959.md) [N](RELEASE_NOTES_HISTORY_through-959.md).
- 965: [G](README_HISTORY_through-965.md) [H](NEXT_SESSION_HISTORY_through-965.md) [B](BACKLOG_HISTORY_through-965.md) [M](METRICS_HISTORY_through-965.md) [N](RELEASE_NOTES_HISTORY_through-965.md).
- 971: [G](README_HISTORY_through-971.md) [H](NEXT_SESSION_HISTORY_through-971.md) [B](BACKLOG_HISTORY_through-971.md) [M](METRICS_HISTORY_through-971.md) [N](RELEASE_NOTES_HISTORY_through-971.md).
- 976: [G](README_HISTORY_through-976.md) [H](NEXT_SESSION_HISTORY_through-976.md) [B](BACKLOG_HISTORY_through-976.md) [M](METRICS_HISTORY_through-976.md) [N](RELEASE_NOTES_HISTORY_through-976.md).
- 981: [G](README_HISTORY_through-981.md) [H](NEXT_SESSION_HISTORY_through-981.md) [B](BACKLOG_HISTORY_through-981.md) [M](METRICS_HISTORY_through-981.md) [N](RELEASE_NOTES_HISTORY_through-981.md).
- 987: [G](README_HISTORY_through-987.md) [H](NEXT_SESSION_HISTORY_through-987.md) [B](BACKLOG_HISTORY_through-987.md) [M](METRICS_HISTORY_through-987.md) [N](RELEASE_NOTES_HISTORY_through-987.md).

992: [G](README_HISTORY_through-992.md); [H](NEXT_SESSION_HISTORY_through-992.md); [B](BACKLOG_HISTORY_through-992.md); [M](METRICS_HISTORY_through-992.md); [N](RELEASE_NOTES_HISTORY_through-992.md).
Archive only after verified CI/Pages: `python scripts/archive-verified-docs.py SOURCE_REV TARGET_REV MAIN_COMMIT MAIN_TREE`; update links/handoff, test before publication.

- 999: Guide [H](NEXT_SESSION_HISTORY_through-999.md) [B](BACKLOG_HISTORY_through-999.md) [M](METRICS_HISTORY_through-999.md) [N](RELEASE_NOTES_HISTORY_through-999.md).
- 1006: [G](README_HISTORY_through-1006.md) [H](NEXT_SESSION_HISTORY_through-1006.md) [B](BACKLOG_HISTORY_through-1006.md) [M](METRICS_HISTORY_through-1006.md) [N](RELEASE_NOTES_HISTORY_through-1006.md).
- 1012: [G](README_HISTORY_through-1012.md) [H](NEXT_SESSION_HISTORY_through-1012.md) [B](BACKLOG_HISTORY_through-1012.md) [M](METRICS_HISTORY_through-1012.md) [N](RELEASE_NOTES_HISTORY_through-1012.md).
- 1018: [G](README_HISTORY_through-1018.md) [H](NEXT_SESSION_HISTORY_through-1018.md) [B](BACKLOG_HISTORY_through-1018.md) [M](METRICS_HISTORY_through-1018.md) [N](RELEASE_NOTES_HISTORY_through-1018.md).
- 1024: [G](README_HISTORY_through-1024.md) [H](NEXT_SESSION_HISTORY_through-1024.md) [B](BACKLOG_HISTORY_through-1024.md) [M](METRICS_HISTORY_through-1024.md) [N](RELEASE_NOTES_HISTORY_through-1024.md).
- 1030: [G](README_HISTORY_through-1030.md) [H](NEXT_SESSION_HISTORY_through-1030.md) [B](BACKLOG_HISTORY_through-1030.md) [M](METRICS_HISTORY_through-1030.md) [N](RELEASE_NOTES_HISTORY_through-1030.md).
- 1035: [G](README_HISTORY_through-1035.md) [H](NEXT_SESSION_HISTORY_through-1035.md) [B](BACKLOG_HISTORY_through-1035.md) [M](METRICS_HISTORY_through-1035.md) [N](RELEASE_NOTES_HISTORY_through-1035.md).
- 1041: [G](README_HISTORY_through-1041.md) [H](NEXT_SESSION_HISTORY_through-1041.md) [B](BACKLOG_HISTORY_through-1041.md) [M](METRICS_HISTORY_through-1041.md) [N](RELEASE_NOTES_HISTORY_through-1041.md).
[Archive 1046](README_HISTORY_through-1046.md).
[Recovery](NEXT_SESSION_HISTORY_through-1046.md); [Backlog](BACKLOG_HISTORY_through-1046.md); [Metrics](METRICS_HISTORY_through-1046.md); [Release](RELEASE_NOTES_HISTORY_through-1046.md).
[Archive 1051](README_HISTORY_through-1051.md).
[Recovery](NEXT_SESSION_HISTORY_through-1051.md); [Backlog](BACKLOG_HISTORY_through-1051.md); [Metrics](METRICS_HISTORY_through-1051.md); [Release](RELEASE_NOTES_HISTORY_through-1051.md).
[Archive 1056](README_HISTORY_through-1056.md).
[Recovery](NEXT_SESSION_HISTORY_through-1056.md); [Backlog](BACKLOG_HISTORY_through-1056.md); [Metrics](METRICS_HISTORY_through-1056.md); [Release](RELEASE_NOTES_HISTORY_through-1056.md).
[Archive 1061](README_HISTORY_through-1061.md).
[Recovery](NEXT_SESSION_HISTORY_through-1061.md); [Backlog](BACKLOG_HISTORY_through-1061.md); [Metrics](METRICS_HISTORY_through-1061.md); [Release](RELEASE_NOTES_HISTORY_through-1061.md).
[Archive 1066](README_HISTORY_through-1066.md).
[Recovery](NEXT_SESSION_HISTORY_through-1066.md); [Backlog](BACKLOG_HISTORY_through-1066.md); [Metrics](METRICS_HISTORY_through-1066.md); [Release](RELEASE_NOTES_HISTORY_through-1066.md).
[Archive 1071](README_HISTORY_through-1071.md).
[Recovery](NEXT_SESSION_HISTORY_through-1071.md); [Backlog](BACKLOG_HISTORY_through-1071.md); [Metrics](METRICS_HISTORY_through-1071.md); [Release](RELEASE_NOTES_HISTORY_through-1071.md).
- 1076: [G](README_HISTORY_through-1076.md) [H](NEXT_SESSION_HISTORY_through-1076.md) [B](BACKLOG_HISTORY_through-1076.md) [M](METRICS_HISTORY_through-1076.md) [N](RELEASE_NOTES_HISTORY_through-1076.md);
- 1082: [G](README_HISTORY_through-1082.md) [H](NEXT_SESSION_HISTORY_through-1082.md) [B](BACKLOG_HISTORY_through-1082.md) [M](METRICS_HISTORY_through-1082.md) [N](RELEASE_NOTES_HISTORY_through-1082.md);
- 1087: [G](README_HISTORY_through-1087.md) [H](NEXT_SESSION_HISTORY_through-1087.md) [B](BACKLOG_HISTORY_through-1087.md) [M](METRICS_HISTORY_through-1087.md) [N](RELEASE_NOTES_HISTORY_through-1087.md);
- 1092: [G](README_HISTORY_through-1092.md) [H](NEXT_SESSION_HISTORY_through-1092.md) [B](BACKLOG_HISTORY_through-1092.md) [M](METRICS_HISTORY_through-1092.md) [N](RELEASE_NOTES_HISTORY_through-1092.md);
- 1102: [G](README_HISTORY_through-1102.md) [H](NEXT_SESSION_HISTORY_through-1102.md) [B](BACKLOG_HISTORY_through-1102.md) [M](METRICS_HISTORY_through-1102.md) [N](RELEASE_NOTES_HISTORY_through-1102.md);
- 1107: [G](README_HISTORY_through-1107.md) [H](NEXT_SESSION_HISTORY_through-1107.md) [B](BACKLOG_HISTORY_through-1107.md) [M](METRICS_HISTORY_through-1107.md) [N](RELEASE_NOTES_HISTORY_through-1107.md).
- 1112: [G](README_HISTORY_through-1112.md) [H](NEXT_SESSION_HISTORY_through-1112.md) [B](BACKLOG_HISTORY_through-1112.md) [M](METRICS_HISTORY_through-1112.md) [N](RELEASE_NOTES_HISTORY_through-1112.md).
- 1117: [G](README_HISTORY_through-1117.md) [H](NEXT_SESSION_HISTORY_through-1117.md) [B](BACKLOG_HISTORY_through-1117.md) [M](METRICS_HISTORY_through-1117.md) [N](RELEASE_NOTES_HISTORY_through-1117.md).
- 1122: [G](README_HISTORY_through-1122.md) [H](NEXT_SESSION_HISTORY_through-1122.md) [B](BACKLOG_HISTORY_through-1122.md) [M](METRICS_HISTORY_through-1122.md) [N](RELEASE_NOTES_HISTORY_through-1122.md).
- 1127: [G](README_HISTORY_through-1127.md) [H](NEXT_SESSION_HISTORY_through-1127.md) [B](BACKLOG_HISTORY_through-1127.md) [M](METRICS_HISTORY_through-1127.md) [N](RELEASE_NOTES_HISTORY_through-1127.md).
- 1133: [G](README_HISTORY_through-1133.md) [H](NEXT_SESSION_HISTORY_through-1133.md) [B](BACKLOG_HISTORY_through-1133.md) [M](METRICS_HISTORY_through-1133.md) [N](RELEASE_NOTES_HISTORY_through-1133.md).
- 1138: [G](README_HISTORY_through-1138.md) [H](NEXT_SESSION_HISTORY_through-1138.md) [B](BACKLOG_HISTORY_through-1138.md) [M](METRICS_HISTORY_through-1138.md) [N](RELEASE_NOTES_HISTORY_through-1138.md).
- 1146: [G](README_HISTORY_through-1146.md) [H](NEXT_SESSION_HISTORY_through-1146.md) [B](BACKLOG_HISTORY_through-1146.md) [M](METRICS_HISTORY_through-1146.md) [N](RELEASE_NOTES_HISTORY_through-1146.md).
- 1152: [G](README_HISTORY_through-1152.md) [H](NEXT_SESSION_HISTORY_through-1152.md) [B](BACKLOG_HISTORY_through-1152.md) [M](METRICS_HISTORY_through-1152.md) [N](RELEASE_NOTES_HISTORY_through-1152.md).
- 1158: [G](README_HISTORY_through-1158.md) [H](NEXT_SESSION_HISTORY_through-1158.md) [B](BACKLOG_HISTORY_through-1158.md) [M](METRICS_HISTORY_through-1158.md) [N](RELEASE_NOTES_HISTORY_through-1158.md).
- 1166: [G](README_HISTORY_through-1166.md) [H](NEXT_SESSION_HISTORY_through-1166.md) [B](BACKLOG_HISTORY_through-1166.md) [M](METRICS_HISTORY_through-1166.md) [N](RELEASE_NOTES_HISTORY_through-1166.md).
- 1175: [G](README_HISTORY_through-1175.md) [H](NEXT_SESSION_HISTORY_through-1175.md) [B](BACKLOG_HISTORY_through-1175.md) [M](METRICS_HISTORY_through-1175.md) [N](RELEASE_NOTES_HISTORY_through-1175.md).
- 1183: [G](README_HISTORY_through-1183.md) [H](NEXT_SESSION_HISTORY_through-1183.md) [B](BACKLOG_HISTORY_through-1183.md) [M](METRICS_HISTORY_through-1183.md) [N](RELEASE_NOTES_HISTORY_through-1183.md).
- 1194: [G](README_HISTORY_through-1194.md) [H](NEXT_SESSION_HISTORY_through-1194.md) [B](BACKLOG_HISTORY_through-1194.md) [M](METRICS_HISTORY_through-1194.md) [N](RELEASE_NOTES_HISTORY_through-1194.md).
- 1200: [G](README_HISTORY_through-1200.md) [H](NEXT_SESSION_HISTORY_through-1200.md) [B](BACKLOG_HISTORY_through-1200.md) [M](METRICS_HISTORY_through-1200.md) [N](RELEASE_NOTES_HISTORY_through-1200.md).
- 1209: [G](README_HISTORY_through-1209.md) [H](NEXT_SESSION_HISTORY_through-1209.md) [B](BACKLOG_HISTORY_through-1209.md) [M](METRICS_HISTORY_through-1209.md) [N](RELEASE_NOTES_HISTORY_through-1209.md).
- 1217: [G](README_HISTORY_through-1217.md) [H](NEXT_SESSION_HISTORY_through-1217.md) [B](BACKLOG_HISTORY_through-1217.md) [M](METRICS_HISTORY_through-1217.md) [N](RELEASE_NOTES_HISTORY_through-1217.md).
- 1225: [G](README_HISTORY_through-1225.md) [H](NEXT_SESSION_HISTORY_through-1225.md) [B](BACKLOG_HISTORY_through-1225.md) [M](METRICS_HISTORY_through-1225.md) [N](RELEASE_NOTES_HISTORY_through-1225.md).
- 1232: [G](README_HISTORY_through-1232.md) [H](NEXT_SESSION_HISTORY_through-1232.md) [B](BACKLOG_HISTORY_through-1232.md) [M](METRICS_HISTORY_through-1232.md) [N](RELEASE_NOTES_HISTORY_through-1232.md).
- 1240: [G](README_HISTORY_through-1240.md) [H](NEXT_SESSION_HISTORY_through-1240.md) [B](BACKLOG_HISTORY_through-1240.md) [M](METRICS_HISTORY_through-1240.md) [N](RELEASE_NOTES_HISTORY_through-1240.md).
- 1249: [G](README_HISTORY_through-1249.md) [H](NEXT_SESSION_HISTORY_through-1249.md) [B](BACKLOG_HISTORY_through-1249.md) [M](METRICS_HISTORY_through-1249.md) [N](RELEASE_NOTES_HISTORY_through-1249.md).
- 1254: [G](README_HISTORY_through-1254.md) [H](NEXT_SESSION_HISTORY_through-1254.md) [B](BACKLOG_HISTORY_through-1254.md) [M](METRICS_HISTORY_through-1254.md) [N](RELEASE_NOTES_HISTORY_through-1254.md) [Manifest](audits/docs-archive-through-1254.json).

- 1260: [G](README_HISTORY_through-1260.md) [H](NEXT_SESSION_HISTORY_through-1260.md) [B](BACKLOG_HISTORY_through-1260.md) [M](METRICS_HISTORY_through-1260.md) [N](RELEASE_NOTES_HISTORY_through-1260.md) [Manifest](audits/docs-archive-through-1260.json).
- 1267: [G](README_HISTORY_through-1267.md) [H](NEXT_SESSION_HISTORY_through-1267.md) [B](BACKLOG_HISTORY_through-1267.md) [M](METRICS_HISTORY_through-1267.md) [N](RELEASE_NOTES_HISTORY_through-1267.md) [Manifest](audits/docs-archive-through-1267.json).
- 1273: [G](README_HISTORY_through-1273.md) [H](NEXT_SESSION_HISTORY_through-1273.md) [B](BACKLOG_HISTORY_through-1273.md) [M](METRICS_HISTORY_through-1273.md) [N](RELEASE_NOTES_HISTORY_through-1273.md) [Manifest](audits/docs-archive-through-1273.json).
- 1282: [G](README_HISTORY_through-1282.md) [H](NEXT_SESSION_HISTORY_through-1282.md) [B](BACKLOG_HISTORY_through-1282.md) [M](METRICS_HISTORY_through-1282.md) [N](RELEASE_NOTES_HISTORY_through-1282.md) [Manifest](audits/docs-archive-through-1282.json).
- 1288: [G](README_HISTORY_through-1288.md) [H](NEXT_SESSION_HISTORY_through-1288.md) [B](BACKLOG_HISTORY_through-1288.md) [M](METRICS_HISTORY_through-1288.md) [N](RELEASE_NOTES_HISTORY_through-1288.md) [Manifest](audits/docs-archive-through-1288.json).
- 1294: [G](README_HISTORY_through-1294.md) [H](NEXT_SESSION_HISTORY_through-1294.md) [B](BACKLOG_HISTORY_through-1294.md) [M](METRICS_HISTORY_through-1294.md) [N](RELEASE_NOTES_HISTORY_through-1294.md) [Manifest](audits/docs-archive-through-1294.json).
- 1303: [G](README_HISTORY_through-1303.md) [H](NEXT_SESSION_HISTORY_through-1303.md) [B](BACKLOG_HISTORY_through-1303.md) [M](METRICS_HISTORY_through-1303.md) [N](RELEASE_NOTES_HISTORY_through-1303.md) [Manifest](audits/docs-archive-through-1303.json).
- 1308: [G](README_HISTORY_through-1308.md) [H](NEXT_SESSION_HISTORY_through-1308.md) [B](BACKLOG_HISTORY_through-1308.md) [M](METRICS_HISTORY_through-1308.md) [N](RELEASE_NOTES_HISTORY_through-1308.md) [Manifest](audits/docs-archive-through-1308.json).
- 1314: [G](README_HISTORY_through-1314.md) [H](NEXT_SESSION_HISTORY_through-1314.md) [B](BACKLOG_HISTORY_through-1314.md) [M](METRICS_HISTORY_through-1314.md) [N](RELEASE_NOTES_HISTORY_through-1314.md) [Manifest](audits/docs-archive-through-1314.json).
- 1325: [G](README_HISTORY_through-1325.md) [H](NEXT_SESSION_HISTORY_through-1325.md) [B](BACKLOG_HISTORY_through-1325.md) [M](METRICS_HISTORY_through-1325.md) [N](RELEASE_NOTES_HISTORY_through-1325.md) [Manifest](audits/docs-archive-through-1325.json).
- 1343: [G](README_HISTORY_through-1343.md) [H](NEXT_SESSION_HISTORY_through-1343.md) [B](BACKLOG_HISTORY_through-1343.md) [M](METRICS_HISTORY_through-1343.md) [N](RELEASE_NOTES_HISTORY_through-1343.md) [Manifest](audits/docs-archive-through-1343.json).
- 1350: [G](README_HISTORY_through-1350.md) [H](NEXT_SESSION_HISTORY_through-1350.md) [B](BACKLOG_HISTORY_through-1350.md) [M](METRICS_HISTORY_through-1350.md) [N](RELEASE_NOTES_HISTORY_through-1350.md) [Manifest](audits/docs-archive-through-1350.json).
- 1357: [G](README_HISTORY_through-1357.md) [H](NEXT_SESSION_HISTORY_through-1357.md) [B](BACKLOG_HISTORY_through-1357.md) [M](METRICS_HISTORY_through-1357.md) [N](RELEASE_NOTES_HISTORY_through-1357.md) [Manifest](audits/docs-archive-through-1357.json).
- 1367: [G](README_HISTORY_through-1367.md) [H](NEXT_SESSION_HISTORY_through-1367.md) [B](BACKLOG_HISTORY_through-1367.md) [M](METRICS_HISTORY_through-1367.md) [N](RELEASE_NOTES_HISTORY_through-1367.md) [Manifest](audits/docs-archive-through-1367.json).
- 1372: [G](README_HISTORY_through-1372.md) [H](NEXT_SESSION_HISTORY_through-1372.md) [B](BACKLOG_HISTORY_through-1372.md) [M](METRICS_HISTORY_through-1372.md) [N](RELEASE_NOTES_HISTORY_through-1372.md) [Manifest](audits/docs-archive-through-1372.json).
- 1382: [G](README_HISTORY_through-1382.md) [H](NEXT_SESSION_HISTORY_through-1382.md) [B](BACKLOG_HISTORY_through-1382.md) [M](METRICS_HISTORY_through-1382.md) [N](RELEASE_NOTES_HISTORY_through-1382.md) [Manifest](audits/docs-archive-through-1382.json).
