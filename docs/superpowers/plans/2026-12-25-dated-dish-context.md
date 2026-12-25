# Dated dish context implementation plan

> Executing in an isolated development branch with test-first checkpoints; no live merge before full tests and CI.

**Goal:** Surface nine already-recorded active dish notes at the point of selecting a dish or reviewing a drink with that dish, without creating new ingredient, special-program or dietary assertions.

**Architecture:** One markup helper for selected catalog dish and exact selected-dish service briefs (all paired/unpaired branches). Finder rows signal a note is available, but no note body becomes an ingredient query or menu-program membership. Use safeUrl, escaping, current dish only and dated source; no changes to food, beverage, persistence, route or cache schema.

**Tech stack:** Static HTML/CSS + ES modules, Node test runner and JS DOM, GitHub Pages service worker.

## Constraints and review focus

- Show existing exact wording only; standalone green beans' pork marker pertains to Redfish plate, not the standalone line; no dietary clearance.
- Keep existing ordinary dish components, exact selected program note, counts, stable IDs, historical redirect labels and pairing reasons unchanged.
- No note for the three not-found historical rows, and no new note on dishes without recorded wording.
- Missing or unsafe URL and absent check date are explicitly handled; escaped text cannot become markup.
- Keep source links readable with 44px targets and large-text wrapping; actual physical iPhone not verified.

## Implementation

- [x] Reconstruct exact 338 candidate branch; 818 New York tests pass on its baseline tree; use a separate worktree so the UTC run uses untouched sources.
- [x] Write `tests/app-dish-context.test.mjs`; first four fail for missing context, fifth preservation guard passes.
- [x] Implement `dishMenuContextMarkup(dish)` in `js/app.js`; use it in selected dish and three selected service brief paths. Add concise marker in finder, style in `styles.css`; exact original data unchanged.
- [x] Run targeted menu sides, program selector and context tests: 15/15 pass.
- [x] Write synthetic missing date/unsafe source regression; verify it fails only on missing date fallback; render explicit unrecorded date.
- [ ] Re-run final focused context tests, regenerate hashes; no data edits.
- [ ] Verify 338 merge and Pages, rebase development tree onto exact main, record exact prior release status, full test suites NY and UTC, GitHub Node22/24 CI.
- [ ] Publish tested tree, verify exact deployed bytes and 320×568 enlarged-text selected dish, zero-pairing scope, source link/ordinary context; record remaining device limitations.
