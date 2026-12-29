# 1804 · Reproducible shortlist responsiveness and direct-inspection measurement

A synthetic four-query batch (Filet wines, two-dish exact Champagne Brut, $8 citrus stage + two dishes, zero wine Watermelon result), warmed and repeated seven times per series. Exact app source baseline1792 `072b67ebe4238754b657c96b9c24afcad93a5915` vs candidate1803 `b77ada370cf56a300bb76b40b79e52d2eb1aac0d` with the same current data/modules and no network, no user data. Run each ref in a separate Node/JSDOM process; reverse order to reduce order bias. Raw samples retained in [JSON](shortlist-perf-1804.json). Synchronous search submission and result-count checks, not browser paint, real interaction time, or iPhone performance.

| Order | 1792 median / 4 questions | 1803 median / 4 questions |
|---|---:|---:|
| 1792 then 1803 | 133.48 ms | 128.87 ms |
| 1803 then 1792 | 124.19 ms | 126.34 ms |

Direction reverses; no defensible performance improvement or regression claim. Both retain exact counts 5/1/1/0 and all five Filet names in equal order. Baseline has zero direct profile controls; candidate has five. In both candidate trials acting once opened exact Filet row with focus; baseline offered static names. This warrants continued integration work rather than speculative wholesale rendering optimization. Repeat `node scripts/benchmark-shortlists.mjs --ref 072b67eb` and `--ref b77ada37` in both orders; measured layout requires live fixture separately.
