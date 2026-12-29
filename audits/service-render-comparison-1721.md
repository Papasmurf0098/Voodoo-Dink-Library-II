# Cumulative service rendering diagnosis · 1721

Compared the exact verified release1710 local tree (9add77a9cd5c432bb1f75262929c632fde8eaf16) with candidate1720 (5ec3b3ea1ccf887e5a37785947fb1cd9ea835a41). Same catalog, same 13 changed-selection actions and 10 stable updates; seven warmed JSDOM trials in each condition, sequential without local test jobs. Candidate includes lookup-scope changes and reviewed example copying.

| Median inclusive phase, ms | 1710 baseline | 1720 candidate |
|---|---:|---:|
| Total changed batch | 2722.31 | 1550.04 |
| Study synchronization | 693.81 | 67.47 |
| Density controls | 211.12 | 17.03 |
| View scope | 55.68 | 6.46 |
| Shortcut UI | 121.64 | 2.34 |
| Table panel | 168.00 | 37.56 |
| Dish examples | 57.53 | 49.88 |
| Results render | 552.95 | 617.79 |
| Card replacement | 352.12 | 431.33 |
| Total stable batch | 134.60 | 68.76 |

The sampled changed batch was 43% shorter and the stable batch 49% shorter. No change to 13 filter calls, 12 deck mutations, or zero filter/deck mutations in stable updates. Inclusive phases overlap and timings vary; individual catalog replacement/favorite work was not improved in this run. This is synthetic JSDOM time, neither a physical-iPhone metric nor a prediction of measured human service speed. No additional optimization claims. Raw scenario reproducible with `node scripts/benchmark-library.mjs --phases --ref 9add77a9cd5c432bb1f75262929c632fde8eaf16` and the candidate commit. Do not add a card-diff layer merely to increase optimization count: the modest current overlap and disclosure/focus contracts need stronger evidence.
