# Static shell render work · 1716

1715 phase diagnosis found density updates, bookmark UI and shortcut updates remained material named phases. Density, view and Discover controls live in fixed shell owners, not variable catalog cards. The prior release scanned the entire document 10 times for these controls on two changed-family actions. Direct IDs/scoped owners now make those 10 lookups zero. The click handlers, search hint, shortcut semantics, pressed states, density and empty-results behavior remain intact.

Seven warmed synthetic JSDOM samples before and after:
| Median batch or inclusive phase | Before ms | After ms |
|---|---:|---:|
| 13 changed selection interactions | 1908.57 | 1387.79 |
| Density control | 214.56 | 12.67 |
| View scope tabs | 51.48 | 6.52 |
| Shortcut UI | 115.73 | 2.14 |
| 10 stable interactions | 127.01 | 63.76 |

This observed synthetic run is not a physical-phone timing or guaranteed improvement. Filter/deck behavior and exact selection are unchanged. Reproduce via `node scripts/benchmark-library.mjs --phases --ref 830d071dcd5f675d6a3a3ecb0f55017f95eecd12`, then the current tree. 8 targeted tests per zone passed before full CI. Broad catalog-node reuse was rejected as a near-term idea: only 36 overlapping cards across the ordinary family/sort transitions in the 13-interaction scenario versus hundreds of rendered cards, and preserving exact source disclosures across changing contexts would increase regression risk.
