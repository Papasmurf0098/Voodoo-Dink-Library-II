# Dish-aware comparison service improvements

**Goal:** Reduce scrolling and manual catalog-search steps when comparing drinks for the selected dish.
**Design:** Add a compact reciprocal jump between the existing comparison heading and exact pairing row, without changing palate-first row ordering. Then provide a reversible comparison-only selector for other drinks with recorded suggestions for the current library dish. Keep ordinary all-catalog search available; never rank by unverified compatibility or change the library dish, Saved, Recent, existing pairing data or original recipe evidence.
**Baseline:** Actual 320×568/200% Cajun Ribeye → Boneshaker → Compass Box Peat Monster: comparison output height 6868px, dish control y3499 while search y39. Dish search itself worked (32 reviewed suggestions, 30 practice cards), with no measured overflow or target-size issues.
**Review focus:** late/missing menu, no pairing evidence, exact selected dish scope, pending search, changed comparison and Back, keyboard focus and hidden controls, no inferred compatibility.
- [x] Add failing tests for exact paired row navigation, changing independently selected dish, reciprocal focus, no route/storage change, unavailable menu and no-evidence behavior.
- [x] Implement a guarded pairings jump and return using existing output/row headings; labels follow chosen dish; no extra state. Keep all primary row order.
- [x] Test and checkpoint (488/488).
- [x] Add comparison-only dish candidates if the baseline justifies it. Show only exact existing dish associations; retain ordinary search, preserve explicit scope and navigation; test empty/recovery and Back.

Three scope regression tests green (full 491/491); next follow a specifically selected comparison-only dish without changing the library dish.
