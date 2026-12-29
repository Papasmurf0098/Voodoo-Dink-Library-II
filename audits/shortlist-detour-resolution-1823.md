# Direct pairing evidence resolution · 1823

Synthetic JSDOM only. Instrumented app source (not shipped instrumentation) at 1822 and working 1823, five repeated open/close detours per scenario, order reversed in the second series. Exact route return and prior dish, requested group focus, profile identity and displayed matching source rows checked. Reuse the already validated request object during one profile rendering; no persistent cache or relaxation of query scope.

| Scenario | 1822 resolver calls | 1823 resolver calls | 1822 sync medians ms | 1823 sync medians ms |
|---|---:|---:|---:|---:|
| Unpriced ingredient | 25 | 7 | 44.48,44.96 | 51.94,50.78 |
| Priced ingredient | 22 | 7 | 41.33,46.22 | 45.71,43.78 |
| Proof and tasting | 16 | 6 | 48.85,47.86 | 54.31,48.77 |
| Exact menu notice | 25 | 7 | 51.27,57.71 | 58.01,53.81 |

Identical source text and profile identities in all four cases across both orders. Resolver calls fell 62.5–72%, but samples show no consistent elapsed-time improvement; no device-speed or actual-user benefit claim. New deterministic test checks max ten resolutions, same source outputs, exact route/selection and focused requested group. All other pairing rows kept. No data changes.
