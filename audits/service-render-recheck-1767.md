# Repeatable order-reversed service render check · 1767

Exact app source candidate1720 `5ec3b3ea1ccf887e5a37785947fb1cd9ea835a41` and candidate1766 `8372f3a0c9f21d3171a6741ca1dbf46f38af79a4`, same current catalog modules/data and same 13 changed-selection/10 stable interactions. Seven warmed synthetic JSDOM samples per series, source order reversed; no local test jobs or code changes during the benchmark. Runtime of this environment differs from previous sessions. This is an app-source comparison, not browser paint or user performance.

| Order | 1720 changed/13 ms | 1766 changed/13 ms | 1720 stable/10 ms | 1766 stable/10 ms |
|---|---:|---:|---:|---:|
| 1720 then 1766 | 787.48 | 830.55 | 42.48 | 46.96 |
| 1766 then 1720 | 809.60 | 759.34 | 40.93 | 39.81 |

Direction reverses: no defensible speed increase or regression claim. Exactly 13 filter calls, 12 deck mutations in each changed series, zero calls/mutations for stable. Current candidate median inclusive `renderResults` 279.46/275.61 ms and card replacement 184.61/196.96 ms; study synchronization 42.75/33.65 ms. Nested timings overlap. No reason to add a complex keyed card-diff/re-render layer now; current DOM replacement costs require browser evidence of real friction before risk. Prior scope: [1721](service-render-comparison-1721.md). Reproduce via `node scripts/benchmark-library.mjs --phases --ref <exact commit>` in both orders. No personal data, network or physical phone measurement.
