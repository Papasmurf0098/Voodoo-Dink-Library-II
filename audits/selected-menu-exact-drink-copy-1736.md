# Keep the menu reference during an exact reviewed drink search · 1736

An exact current beverage-name selection can narrow the pairing results without losing the selected dish's independent menu reference. The query must resolve uniquely to a listed drink with a reviewed relationship to that exact dish, and must not also resolve to a dish. Any unresolved, unrelated or exact food question still hides the ordinary selected copy; the named food lookup takes precedence. Neither the drink name nor private query/route is added to the menu-only copy. The separate reviewed-match copy remains available.

The initial red cases uncovered both the desired exact-paired behavior and an overly broad proposed zero-pair fallback. The wider implementation failed the existing Campari-after-named-reference regression (Campari has no Raw Oysters pairing). Tightened the eligibility to exact reviewed dish relationship rather than weaken the existing test. Verified narrower named match, unrelated zero-pair query hiding and recovery on clearing, arbitrary query hiding, exact named food reader handoff. 16 related tests each in America/New_York and UTC passed, with 44 release hashes and nine guide contracts. No catalog or source change.

## Performance check on the previous candidate

Two sequential order-reversed comparisons of exact 1730 and 1735 commits; seven warmed JSDOM trials per revision in each run, 13 changed and 10 stable interactions. Synthetic timings, not physical-device or human speed. Order effects were substantial:

| Median batch or inclusive phase (ms) | 1730 first | 1735 second | 1735 first | 1730 second |
|---|---:|---:|---:|---:|
| Changed selection | 1215.10 | 1433.83 | 1297.25 | 1431.60 |
| Stable updates | 57.46 | 63.22 | 61.92 | 71.76 |
| Named meal control placement | 2.38 | 11.01 | 8.97 | 2.91 |
| Results render | 420.84 | 573.61 | 493.58 | 533.77 |
| Catalog replacement | 287.90 | 425.51 | 353.36 | 343.77 |

Filter/deck counts unchanged: 13/12 changed, zero/zero stable. Named meal placement gained a small consistent 6–9ms inclusive per 13 actions; whole-batch direction reversed across order, so no defensible overall speed improvement or regression claim. No premature card-diff/cache rewrite. Reproduce: `node scripts/benchmark-library.mjs --phases --ref 86b59aa0bb3809f6cc4a8f8b3df7157ad17c4d5f` and `--ref 0828f07a2c891b9f4869c00c464663072d3740a2` in both orders.
