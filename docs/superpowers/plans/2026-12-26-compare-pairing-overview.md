# Comparison pairing overview implementation plan

Goal: preserve usable exact food comparisons during service without scrolling through two long name lists. Existing comparison-only dish selector is retained. Recorded special service metadata is also absent from comparison, despite being available in full profiles.

- [ ] Write exact long-list and scope regressions: first three examples and count, full ordered names in a collapsed disclosure; short/empty and selected-specific rows unchanged. S.Pellegrino has 36 suggestions, 775 characters of names before changes. Use real data.
- [ ] Test state: same comparison disclosure focus/open survives inspection and Back and optional food recovery, not a changed second drink or selected dish. No route/storage changes.
- [ ] Label exact nonregular service in comparison picker and selected row using current checked menu metadata; regular and unavailable food remain untagged. No availability inference or changes to catalog.
- [ ] Implement scoped rendering and bounded comparison checkpoint fields; run targeted NY/UTC tests, full CI and exact Pages verification. Verify simulated narrow view, no physical device claim.
