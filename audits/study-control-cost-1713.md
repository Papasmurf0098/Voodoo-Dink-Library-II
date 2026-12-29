# Study-control rendering and replacement · 1713

Observed baseline from 1711/1712: repeated selection queried the full DOM for already-attached static study buttons, in addition to the cached label path. An explicit replacement of a moved named action resurrected the detached original (two identical actions after leaving the question). This was reproduced with a synthetic DOM fixture; not a report of actual user data loss.

Reuse the existing connected-node cache for selection state and named action placement, and transfer the existing home marker from a replaced control to its current attached replacement. All pool computations, checkpoint validation, source identity, pending-state guards and click-handler validation remain intact.

Red/green regression: two family changes formerly required 36 document-wide study-action lookups, now exactly 2 (the table-pairing path remains separate). Detached duplicate count 2 → 1 with the replacement retained at its original home, then re-adjacent to the exact answer. Existing labels, focus, named explicit study, access context, and source eligibility tests: 17/17 in America/New_York and 17/17 UTC. Whole-repository CI is a separate publication gate.

Reproducible diagnostics: `node scripts/benchmark-library.mjs --phases --ref 04e0081d059250b1426ffd2279a59de54b136be6`, then `node scripts/benchmark-library.mjs --phases`. Seven warmed JSDOM samples, 13 changed interactions for each batch.

| Inclusive phase (ms) | Baseline | Candidate |
|---|---:|---:|
| Total changed batch | 2733.49 | 3001.76 |
| Study selection | 693.81 | 99.06 |
| Named study action placement | 176.52 | 0.79 |
| Catalog replacement | 376.02 | 529.76 |
| Total stable batch (10) | 218.32 | 194.38 |

An initial concurrent run also reduced the study phase (1316.71→137.29 ms) but other phases fluctuated. The uncontended repeat confirms the specific eliminated work, not an overall speedup: the total was slower in that repeat. Neither wall timing is a claim about a physical phone. Both builds had 13 filter calls, 12 deck mutations, and zero filter/deck work during stable interactions. Continue profiling the catalog replacement and other rendering phases before claiming a whole-workflow gain.
