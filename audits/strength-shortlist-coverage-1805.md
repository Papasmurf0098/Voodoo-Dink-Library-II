# 1805 · Where explicit numeric shortlist coverage can help

Synthetic audit of 67 listed dishes × seven common exact reference constraints (469 single-dish scenarios), using only recorded menu-listed data and the same explicit same-unit source eligibility used by the shortlist. Counts are scope combinations, not unique beverages, customer behavior, or serving/availability facts. [Full row ledger](strength-shortlist-coverage-1805.json) · reproduce with `node scripts/audit-strength-shortlists.mjs`.

| Constraint | Zero | >5 | Complete 1–5 | Numeric source gap 1–5 |
|---|---:|---:|---:|---:|
| Bourbon under 100 proof | 55 | 5 | 2 | 5 |
| Bourbon under 90 proof | 59 | 2 | 1 | 5 |
| Rye under 100 proof | 60 | 2 | 4 | 1 |
| Gin under 100 proof | 63 | 2 | 0 | 2 |
| Beer under 8% ABV | 37 | 0 | 16 | 14 |
| Spirit under 40% ABV | 61 | 2 | 4 | 0 |
| Wine under 14% ABV | 67 | 0 | 0 | 0 |
| **Total** | **402** | **13** | **27** | **27** |

No small scenario lacked individual pairing source coverage. Filet / Bourbon <100 proof has five matches, two same-unit copy-eligible references (TX Straight Bourbon, Michter's) and three appropriately excluded: Rough Rider requires exact cask/release, Buffalo Trace alternate market 40% vs stored 45%, Four Roses distinct 80/100-proof versions. Existing recorded sources cannot confirm venue bottle; do not loosen source guard. Beer is the largest opportunity for future exact identity/source coverage (14 scenarios; potentially overlapping records), but existing conflicts remain deliberate. Wine has no eligible reference numeric rows in this strict scope because vintage/label dependence remains unresolved; do not treat zero as no available wine. Next: provide a concise in-context path to inspect excluded exact label/version evidence, or improve research only when an exact source can resolve it. No data edits or user-effect claims.
