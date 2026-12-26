# Service note and release footer text scaling Implementation Plan
**Goal:** Make nine measured fixed reading-size labels respect root font scale with unchanged default sizes. 
**Architecture:** existing CSS selectors, convert literal px to rem, constrain wrapping in footer, extend existing test-only geometry probe. No app UX controls or data changes.
**Constraints:** same default appearance, root32 2× measured sizes, no horizontal overflow or short effective targets, no physical iPhone claim, existing links/buttons and source wording unchanged. 
- [ ] Test before implementation in new tests/service-note-text-scale.test.mjs; read stylesheet and match exact existing footer selector .75rem; lookup and reviewed example note/flavor/small/caution .8125rem. Read browser layout-probe.mjs and require all nine selector strings in readingMetrics. Assert wrapping rule for footer source links/status and no max height/truncation. Red with existing 12/13px. 
- [ ] Update exact CSS rules and add footer robust wrap. Add nine fixed selectors to probe measurement without exposing content. APP_REVISION=429 regenerate release hashes. 
- [ ] Focused style and browser-layout suite, exact full tests sequential after predecessor verified, actual Pages proof at root16/32 for nine selectors and 320×568 layout. Main exact data all unchanged. Document measurements and real limitations.

Self-critique: initial three CSS/probe tests red on measured fixed sizes; first focused suite caught explicit prior fixture version v13 expectation. Bump fixture import to v14 to avoid stale browser probe and update the assertion to exact new version; do not weaken it. Final 42/42 focused tests pass. Runtime ad016e4466bc9da25dcbceeb hashes44. Actual deployed measurement pending after predecessor.
