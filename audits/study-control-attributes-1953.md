# 1953 · Keep unchanged study controls stable across selection renders

Observed 1952 synthetic Beer exact-name resort: 399 observed body attribute changes, including 28 redundant study-control writes on 11 controls (9 hidden, 9 disabled, 10 title). Every one of those study writes had identical old/final value. Repeated changes needlessly churn native reflected attributes even when eligible source set and label are unchanged. This is a DOM mutation observation, not a performance or assistive-technology outcome.

Scope: guard unchanged disabled, hidden and title only for normal study selection, sourced-strength and two-dish study controls. Preserve the original exact availability expressions, counts, labels, paused/revealed checkpoint validation and focus recovery; no new cache, skipped computation or data change. Existing local food controls already used guarded writes. Keep hidden recorded-ingredient label behavior unchanged; tests compare visible labels and all availability/help attributes, and actual cohort transitions still update exact displayed counts.

Test-first: baseline same-13-member Beer resort reports 28 writes, strengthened candidate requires 0 with identical control state and reversed original exact roster. Cocktail transition still enables 25 original builds, disables zero available published price cards and restores Beer controls (13 price references) without replacing them. Focused UTC 2/2; broader both-zone study/checkpoint/table tests running. Full CI and actual browser behavior remain required before deployment. No user/device speed claim.

Focused tests passed 2/2 in both UTC and America/New_York. Guide9, release hashes44, QA import1953, syntax/catalog parity/diff verified. Broader 93-file study/checkpoint regression in progress.
