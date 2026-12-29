# Service-render diagnostic, checkpoint 1712

Baseline production source: 1711 (07090fa622d3f942033c14f1f9087a333a3f1aa1).
Run `node scripts/benchmark-library.mjs --phases` after `npm ci --ignore-scripts`.
The benchmark instruments an in-memory copy. It uses only synthetic JSDOM interactions, not a physical phone or browser paint timing. Seven warmed samples, 13 changed selection interactions and 10 stable selection interactions per sample.

| Changed selection phase | Median inclusive milliseconds | Median calls |
|---|---:|---:|
| Entire interaction batch | 2440.01 | 13 |
| renderLibrary | 2289.58 | 13 |
| syncStudySelection | 633.25 | 13 |
| renderResults | 544.40 | 13 |
| replaceCatalogCards | 376.17 | 12 |
| renderTablePairing | 152.05 | 13 |
| renderCategories | 117.76 | 13 |
| renderDishExamples | 51.50 | 13 |
| getFiltered | 38.15 | 13 |
| cardMarkup | 9.62 | 436 |

Stable selections: 130.77 ms per 10 interactions, with zero filter calls or deck mutations. Nested inclusive timings overlap and must not be summed. These are diagnostic observations from one environment and are not an optimization result. The next experiment should isolate work inside syncStudySelection, then compare any proposed optimization against unchanged exact study eligibility, active rounds, checkpoints, current query, pending state, count labels, keyboard focus and results. Do not skip study synchronization simply because a study round is closed; the visible eligible count is a service contract.

Reproduction with the checked-in optional switch: batch 2581.51 ms, study synchronization 692.81 ms, results 521.48 ms, replacement 358.55 ms, filtering 44.79 ms. Stable batch 118.88 ms, zero measured render phases, filter calls or deck mutations. Seven samples each; exact 13 renderLibrary and study synchronizations in each changed sample. Same ordering in both runs; absolute timing fluctuates.
