# Selected-dish profile evidence navigation

**Goal:** Resolve measured Page484 Santa Margherita/Raw Oysters Service brief → exact pairing group gap of 1560.96875px at root16 and 4393.984375px at root32 (320×568). Generic Food pairings selector exists at top but service brief has only explanatory text.

**Architecture:** Turn the existing “See Food pairings” guidance into a compact selected-dish jump where exact current listed dish and pairing exist. Reuse existing exact focus dispatch for secondary pairing with explicit separate primary guards; add a return to exact primary service action inside its full pairing group. No duplicate content/panel or source. Generic chooser and secondary path remain unchanged. Old/replacement dish links retain text guidance rather than implying equivalence.

**Constraints:** No new data, evidence, availability, strength, recipe, dietary or pairing claims. No route/storage change, no stale or unselected target substitution, no new action if food unavailable or no exact reviewed selected pairing. Recorded/unresolved strength and flavor qualifications remain before the jump. Responsive text and minimum 44px targets.

- [ ] Red: exact primary focus + return; two-dish profile primary/secondary independent; no match/legacy; stale target; unresolved record scope.
- [ ] Green: conditional markup, exact selected-pair guard and target, exact return; reuse existing 44px class.
- [ ] Related regression tests and full explicit NY/UTC CI; verify exact tree and Pages bytes.
- [ ] Actual narrow profile: one tap at selected dish card, exact visible Raw Oysters reason/cautions, return focus, no measured overflow/short targets.
