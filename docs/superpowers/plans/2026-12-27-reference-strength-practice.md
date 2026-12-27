# Reference strength practice implementation plan

> **For agentic workers:** Use executing-plans; work test-first and checkpoint. User authorized autonomous iteration without questions.

**Goal:** Add a useful exact numeric product-reference recall mode for restaurant staff, never present it as confirmed venue strength or serving size.

**Architecture:** Reuse existing bounded study UI, per-scope same-tab checkpoints and source fingerprints. Expose the mode only when the user explicitly selects Numeric product reference or a numeric reference band; exclude numeric queries (answer exposed), training/ingredient/tasting modes, pending menu, unlisted, low confidence, unresolved/conditional label-check required, conflict beers, nonalcoholic menu labels and recipe-dependent values. Require existing retrieved study evidence. Exact reference ABV and explicitly recorded proof when present; profile scope and strength note; no inferred measurements or stock. A button in the result bar shows actual eligible count and is hidden in unrelated views or during practice. Keep all existing checkpoints and data/backup schema, no backend.

**Tech Stack:** Static ES modules, existing JSDOM tests, native same-tab session storage.

## Steps
- [ ] Write tests on explicit Beer reference scope (nine eligible, four conflicts excluded), exact answer and caveat, no saved or recent mutations, unrelated views and numeric query hidden. Establish RED.
- [ ] Implement reference strength pool, exact evidence fingerprint and independent bounded slots for reference and three bands, requiring the fingerprint on resume. Reuse UI action guards, existing practice round and profile inspection, hide during active study and restore focus.
- [ ] Test pause/resume across scope, altered same-ID strength source invalidation, exact show/hide controls, pending-query stale action. No weakening prior tests.
- [ ] Run focused both zones, complete CI, narrow preview after verified deployment. Document exact coverage, source limits and no physical device claim.
