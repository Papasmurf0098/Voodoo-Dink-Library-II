# Dessert price recall implementation plan

**Goal:** Dessert-only lookup should show and practice the five already verified, identical Lunch/Dinner dessert rates without requiring unrelated dish browsing or inventing another menu rate.

**Architecture:** Add a narrowly scoped projection of the two existing regular-menu references. Keep the ordinary Lunch/Dinner/Brunch API unchanged; only the explicit Dessert local scope uses the combined rate. Reuse the same study action, same-tab checkpoint scheme, local-only refresh, source links and hidden-clue flow. No new menus, database, dependency or catalog data.

**Baseline:** All five desserts have separately verified Lunch and Dinner rates, equal per dish in the December 26 remaining-price ledger. The explicit Dessert lookup currently hides every price and study action; the existing regression guards against treating Dessert as a standalone third daypart.

**Alternatives:** Leaving the action hidden forces the user to know the menu's internal Lunch/Dinner classification. Duplicating the Dessert prices would create a new potentially divergent source. Choose an equal-rate projection that validates the exact Dessert/Lunch/Dinner service memberships, listed state, two original source URLs and matching portions. A future asymmetric or missing rate will not be rendered as common; users may consult each explicit original scope.

## Tasks
- [ ] Test `getPublishedDessertDishRate(dish)`: 5 expected rates, exact source/date and `service:'Lunch / Dinner'`; reject non-Dessert, missing daypart, unlisted, uncertain source. Existing regular API must still return null for Dessert.
- [ ] Test current Dessert lookup five historical prices, one counted study control, exact named answer with both original services and source. Assert clue hiding, same-tab resumption/return focus, no local storage writes, no price if any/invalid/add-on-only/empty.
- [ ] Implement helper in catalog.js; import in app.js and use only for explicit Dessert lookup and scoped study. Add Dessert to existing supported checkpoint scopes; unchanged regular fingerprint serialization and labels for ordinary scopes. For Dessert, phrase progress and prompt as published Lunch/Dinner dessert price, not an unsupported standalone daypart.
- [ ] Run focused tests against 803 candidate baseline (expected RED for absent helper/action); green after implementation. The old explicit Dessert-hidden assertion is superseded by the stricter scoped five-card test, but existing assertions that the original daypart API never accepts Dessert stay intact.
- [ ] Preserve all old 276 references and catalog/food/mirror bytes. Run full suite both CI timezones, exact remote/merge tree and Pages. Actual narrow browser verify Dessert five rows and one exact Midnight Fortune $14.99 Lunch/Dinner answer; no layout issues or short targets. 
