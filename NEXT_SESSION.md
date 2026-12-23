# Voodoo Drink Library II · recursive improvement checkpoint

User requested a drink-by-drink review and update, followed by ongoing recursive improvements. Keep the existing GitHub Pages application and local storage; do not change Quick Capture. The previous repository main is 2f3b05e3adb01512506edc9abf035bd6d1111386 (PR #13); no open PRs/issues at reconstruction. Current branch dot/dec22-wine-profile-audit.

## Wave 1 / 2026-12-22

Six corrected records, 353 remaining (359 stored including one duplicate; 358 distinct). See audits/recursive-review.json, data/flavor-audit.json.recursiveReview, and RESEARCH_AUDIT.md. The ledger records prior and current values, exact source URL/retrieval date and remaining uncertainty. Preserve all existing sourceRecord and menu dates. New reviews update only the reviewed records. The active audit's evidence-status and confidence totals are recalculated; retain October category history. Both catalog copies must be byte-identical.

Baseline: Node 24.24.0, npm ci initially failed because default cache path was unavailable; using npm ci --ignore-scripts --cache /tmp/voodoo-npm-cache resolved it with unchanged lockfile. 53 baseline tests passed. Run npm run check and git diff --check after each reviewed batch, including the new ledger tests. Do not merge failing data or code. Native iPhone/VoiceOver/offline reinstall not tested.

Next proposed batch: low-confidence spirits, e.g. Iron Smoke Straight Bourbon, Widow Jane Lucky Thirteen, Cynar 70 Proof, Corazón Blanco, and Ghost Tequila. Check exact expression first; do not infer identity or strength where venue name is ambiguous. Continue across each category until every stored ID has a new ledger row; count distinct profiles separately. For unresolved references, record what is verified and what only venue evidence could establish. No invented notes. Subsequent waves should append to the existing ledger and update latest-row coverage without repeating reviewed profiles unless source or product changes. Test exact dates per ledger and all existing invariants.

Publication: use a single blob for identical catalog files, a batch tree referencing that blob and the other changed docs/tests. Confirm tested tree equals GitHub tree, open PR, await CI and verify Pages deployment. Do not resend pending/canceled approvals or bypass approval mechanisms. Report actual tested/merged/live separately. Live URL https://papasmurf0098.github.io/Voodoo-Dink-Library-II/.

Wave 1 validation: all 55 tests pass (53 baseline + two new), catalog copies match and git diff --check is clean.
