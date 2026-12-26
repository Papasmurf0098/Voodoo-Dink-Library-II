# Regular noncocktail family price scan Implementation Plan

**Goal:** Extend the existing opt-in regular-price scan to the 25 exact listed Beer, RTD, Mocktail, Soft Drink and Water prices without changing card defaults or the catalog.
**Architecture:** Reuse the established button, accessible card and dated single source notice. Scope the session-only preference to either an exact regular cocktail section or an explicit eligible family with no menu section. Preserve the original source group per card; do not infer prices, program eligibility, package size, bottle or flight content.
**Review focus:** Empty search retains same-scope preference; different family/section resets; profile detours preserve; source link and ARIA description remain valid; no whiskey/flight or All-family scanning.

- [ ] Add DOM tests for five counts, group and exact values, opt-in, no global/whiskey scan, change/reset and empty query/profile detour.
- [ ] Observe failing tests before changing app.
- [ ] Implement scope key, exact price helper and existing source/card markup additions; use original regular cocktail behavior unchanged.
- [ ] Verify targeted old and new tests, full check, release hashes, both CI zones and actual Pages.
- [ ] Update recovery docs and commit with exact remote tree.
