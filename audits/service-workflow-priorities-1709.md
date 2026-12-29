# Service workflow audit · candidate 1709

## Baseline and scope

All 838 active / 840 stored pairing relationships have individual scoped evidence in candidate 1702. Search, exact menus, strength, price, compare, study, source links, local backups and offline cache already exist. The next priority is service speed and clarity, not duplicating features. A synthetic DOM benchmark at candidate 1705 ran seven measured trials: 13 changed-selection actions median 2505.04 ms total, 32.28 ms in filter computation, 12 deck mutations; 10 stable updates 116.70 ms, zero filter calls/deck mutations. Not device or user speed; dominant render costs still need instrumentation.

Evidence-informed design rationale: [NN/g usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) (recognition, clear status, recovery); [WCAG text resize](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) and [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum). The project retains its 44px target convention for primary mobile controls; this does not imply complete WCAG or actual-device compliance. No clinical or actual user-behavior outcome claimed.

Scores are estimates using benefit25%, cognitive effort20%, frequency15%, integration10%, reliability10%, accessibility10%, feasibility5%, originality5% minus complexity/regression penalty. All are static Pages compatible, local only; no subscriptions or tracking. Actual acceptance checks outrank the score.

| Candidate | Score /10 | Implementation status | Complexity / cognitive burden / regression risk |
|---|---:|---|---|
| Pairing application date clarity | 8.50 | Candidate 1704–1705 implemented | Low / none / low |
| Direct examples from the selected dish | 8.45 | Candidate 1706 implemented | Low / low / low |
| Facts-first expanded evidence | 8.30 | Candidate 1704 implemented | Low / none / low |
| Regression check on profile detour | 8.25 | Next verification | Low / none / low |
| Source-disclosure keyboard recovery | 8.00 | Check existing before new work | Low / none / low |
| Narrow/large-text new jump layout | 7.85 | Next verification | Low / none / low |
| Large-result DOM render cost | 7.40 | Hypothesis / benchmark first | Medium / none / medium |
| Unconfirmed identity and actual service | 7.35 | Ongoing only with new evidence | Medium / low / low |
| Physical accessibility and offline upgrade | 7.35 | Blocked on actual device | Medium / low / low |
| Self-contained budget shortlist copy | 7.25 | Candidate 1708 implemented | Low / low / low |
| Search-question discoverability | 7.20 | Hypothesis / inspect current grammar | Medium / low / medium |
| Self-contained profile and comparison copy | 7.10 | Candidate 1705 implemented | Low / none / low |
| Release/regression fixture resilience | 7.10 | Next inspection | Medium / none / low |
| Offline source-panel fidelity | 7.00 | Verification needed | Medium / none / medium |
| Complete coverage scorecard | 6.70 | Candidate 1703 implemented | Low / none / low |
| Study checkpoint source-cost profiling | 6.45 | Hypothesis / benchmark first | Medium / none / medium |

[Full candidate detail, rationale, objective acceptance and individual scores](service-workflow-priorities-1709.json).

Next: confirm actual current release, QA the direct example-to-profile detour and narrow text, and profile dominant rendering before optimizing. Do not create extra dashboards or duplicate price, proof, search or source modes.
