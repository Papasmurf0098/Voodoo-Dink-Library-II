# Recipe comparison navigation implementation plan

Goal: read exact original preparation and recorded ingredient comparisons quickly during restaurant service without conflating them.

Verified baseline: live 389, Fortunate Son vs Snake Oil Salesman, simulated 320×568 root 32px: compare heading offsetTop 8575, closed original build summary 12831 (difference 4256 CSS px, about 7.5 viewport heights), only existing food pairing jump. Direct Blanche version shortcut is already covered and must remain unchanged.

Design: add one comparison-only jump, choosing the original build disclosure when both exact training sources exist or the recorded ingredient row otherwise. In the latter row retain a separate, explicit link to original builds only if both exact sheets exist. Add direct return to the comparison overview and an explicit cross-link between recorded ingredient list and original builds where both exist. No extra control on comparisons with neither. Do not move tasting rows, add recipes, infer current builds, change URL/storage or alter source records. Focus the opened summary or recorded heading; returning focuses actual current jump; keep the same two drinks, search, filters and open disclosure across existing Previous workflow.

- [x] Write regressions for exact two-sheet jump, original/recorded cross-navigation, one-sheet fallback (no invented source), no-source guard and Back preservation. Run before code (expected failure missing shortcut).
- [x] In js/app.js render conditional comparison source navigation from actual available markup; extend existing safe delegated jump mechanism; use existing 44px wrapping button style.
- [x] Test normal and abnormal paths including changing comparator, returning from other profile, shared route, source scopes. Verify unchanged input data and source lines.
- [ ] Run focused legacy comparison tests, regenerate exact release hashes; full NY/UTC, diff check, exact tree, CI, Pages and live narrow browser.
- [ ] Update compact active docs and save checkpoint.
