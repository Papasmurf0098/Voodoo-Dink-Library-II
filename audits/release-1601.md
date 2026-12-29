# Release 1601 — verified deployment and simulated guide usability

- PR: https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/360
- Main commit: `ec5fcc1508896e42c8146af4ea636793cda21337`
- Main tree: `f4b8832eb45431a21dfdd6ce1c057ff850120295`
- Tested synthetic merge: `c582ca88c2c77ef4dfa9649b542beef7e19376fe` (exact same tree).
- [CI](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/actions/runs/52448142717): 1006 files, four shards in Node 22 / America/New_York and Node 24 / UTC. Each timezone: 853 + 901 + 781 + 782 = 3317 passed; no failures, skips, cancellations or todos. Both aggregate gates passed. All 44 asset hashes and nine service-guide contracts verified.
- [Pages](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/actions/runs/52449308856): build, deployment and report successful. Chrome reopened and displayed revision 1601. The attempted all-file public byte check was interrupted by a network-policy denial, so no public file-count or full byte-match claim is made. The last full public byte-check release is 1597 (744/744).
- Tested Dec 29 at fixed desktop Chrome iframe 320×568 CSS pixels, root text 32px (200%). This is a simulated narrow display, not a physical iPhone, VoiceOver, touch, or offline-upgrade test.

Heading to first runnable example / total topic height, CSS px (1597 → 1601):

| Topic | First example | Topic height |
|---|---:|---:|
| Ingredients & recipes | 93 → 93 | 1059 → 1059 |
| Tasting notes | 4138 → 233 | 5080 → 1346 |
| Strength & origin | 1708 → 450 | 2755 → 1667 |
| Prices | 6264 → 190 | 7230 → 1326 |
| Compare drinks | 49 → 49 | 1129 → 1129 |
| Menu availability | 49 → 49 | 540 → 540 |
| Two-drink study | 710 → 190 | 1668 → 1368 |
| Short names & dishes | 2836 → 276 | 5058 → 2719 |

All 74 examples remain; five optional explanations initially collapsed, three existing example-first topics unchanged. The Prices disclosure opened and retained exact original charging-unit caveat; closing it and pressing Price of Bourbon Peach Tea ran the exact question and answered $13.99 Cocktails, checked 2026-12-26, confirm current price. No measured sideways overflow (document 305, viewport 320). These are measured geometries, not measured user time savings. The 1598 synthetic regression reduced six repeated paused-cohort fingerprint/queue validations across three unrelated sorts to zero while actual resume still freshly checks its source.
