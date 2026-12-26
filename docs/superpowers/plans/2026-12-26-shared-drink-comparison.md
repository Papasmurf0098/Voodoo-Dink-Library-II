# Compare alternatives for both table dishes
Goal: retain the exact two-dish scope across the existing compare workflow, so a server choosing one drink to suit two orders can compare eligible alternatives and both reasons without toggling back and forth.

Baseline: actual public revision790 at CSS320×568 / doubled root text, Angel's Envy Finished Rye from roasted chicken + cornbread offered only first dish (162 alternatives) or later cornbread (97). Comparing Basil Hayden Dark Rye showed two exact reasons per dish only when switched. The exact intersection has 92 alternatives excluding the first drink.

Approach: reuse the existing candidate scope toggle, existing comparison dish selector and existing pairing jump/return. A private ordered table key only from a valid, directly entered shared card/name picker; neither a public shared comparison nor ordinary/nested profile gets a second dish. Before the first comparison the toggle offers both; after opening a comparison its explicit selector governs the scope. A deliberate both-scope selection defaults the comparison output to both; manual unrestricted comparisons still default to Library, and either single dish or all remain available. Separate library and independent stage filters intersect exactly; same-proof search applies to the current pool. No new public route parameter, storage key, catalog, source or pairing change.

- [x] Test-first exact 92-item roster/paging, both reasons for each drink, first-only and second-only choices, missing reviewed suggestion, both card and picker origin.
- [x] Test-first private return/forged scope/temporary food failure. Ensure unavailable food hides exact scoped candidates, does not silently broaden, preserves the previous page count and query on recovery.
- [x] Implement sharedComparisonContext and pendingSharedComparisonKey, scoped candidate context/label, two-group comparisonPairingMarkup reusing existing comparisonPairingRow. Preserve existing focus and all ordinary row renderers.
- [x] Test independent stage/current library count intersections and exact 100-proof candidates, public share only two IDs. Check nested inspection and exact picker return.
- [ ] Run immutable previous baseline and exact candidate check, Git diff and protected data/mirror equality. Verify actual CI in both zones, merge exact tested tree, Pages byte check.
- [ ] Live desktop narrow doubled text: one scope activation gives 92, Basil Hayden Dark Rye compares both reasons for each drink, one jump/return, option switches scope to chicken162/cornbread97; no observed horizontal overflow or effective short targets. No physical iPhone/VoiceOver claim.

Acceptance: no new facts, ranking, measured pairing claim, or private context in shared links; all existing settings and original source rows retained.
