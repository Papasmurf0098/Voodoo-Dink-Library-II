# Practice source inspection implementation plan

**Goal:** Let a learner inspect an original training line directly from a revealed technique card then return to the unchanged card, source focus, and checkpoint.
**Architecture:** Retain existing term card identity and selection signature. Attach the exact original field to each technique example. Reuse the existing profile route/history, source line focus targets and safe practice detection. Never infer a source from a display label or move the user to another recipe.
**Tech stack:** Static JavaScript, current CSS, Node DOM tests; no new dependencies.
**Constraints:** GitHub Pages, offline release hashes, user data and backup compatibility; original 237 lines, two beverage JSON copies, and other practice mode behaviors unchanged.
**Review focus:** same wording across distinct fields, stale revealed control, tampered/missing source field or recipe, source selection lost during inspection, focus delayed during profile opening.

- [x] Add a failing DOM test selecting DePeache Mode and revealing Dirty dump; no link before reveal. Both exact build and ice link actions should focus matching line and preserve current practice/Recent on close.
- [x] Add a test for altered field/line or recipe ID and a pending query: never open a wrong profile or stale selection.
- [x] Add a Saved-scope lost-selection scenario: closing returns results, never a disconnected button.
- [x] Add structured trainingField in js/build-sheets.js, technique-only buttons in renderStudy, guarded click action, field/line-targeted renderProfile and exact returnOrigin matching in js/app.js. Use existing button CSS. Handle missing target by falling back to field/training safely.
- [x] Test targeted scenarios, unchanged study modes and full npm run check. Verify release hashes, exact catalog equality, git diff check, checkpoint and batch publication if all pass. Actual deployment/browser check remains pending.

## Follow-on: complete the source inspection path

- [x] Named product and general ingredient example headings activate only the exact current revealed card's recipe note. Preserve source lines and scope. Tests cover menu-only, original-training-backed, general term, tampered target, and supplemental-only multi-recipe nested note returns. Full 479/479 passed.
- [x] Preserve the default three-example preview; allow a single optional expansion to all recorded results only when the revealed card has more than three. Six technique cards have 37 recorded example associations across them; 19 beyond the initial previews. Keep explicit expansion in the existing bounded study checkpoint, never show expanded examples before reveal or when advancing. The test uses the 12-example Strain card and its fourth exact original line, verifies collapse and return, and resumes after reload. Older checkpoints without the optional flag remain compatible.

- [x] Actual 320×568/200% baseline identified 50px first column and 1,014px group. Scope a single-column layout to recorded practice examples, minimum 44px buttons, and update content-free QA geometry. Two targeted tests passed; full 482/482 passed; actual after measurement pending.
