# 794 · Regular menu ordering-option lookup

User-authorized recurring service improvement; no change to source data. Reproduced published 792 at CSS 320×568, root 32px: ordinary "High Life" returned zero dishes despite the dated roast chicken option being in the separate disclosure. Keep ordinary semantics deliberately unchanged. Alternatives: include extras in default results (rejected: appears to be base ingredients/specials), separate dashboard (rejected: duplicates lookup); choose explicitly scoped local checkbox in existing dish finder.

## Tasks / acceptance
1. Add regression tests first; prove ordinary High Life remains 0 while explicit options scope returns 1; exact six records, per-option matching, the specific Bolognese request (first sentence searched, full caution shown; caution words not searchable), No special/Brunch/Dessert matches, prospective counts, no synthetic add-on price or base-dish claim.
2. Single catalog helper for scoped option records and search; preserve all default results. Add counted explicit checkbox, scope note, option-only cards without ordinary/special rates, and recovery actions. Preserve other filters, service and IME guard, no day shortcut in options mode. Validate stale row at click, open and focus existing exact regular options disclosure. Same-tab checkpoint optional flag, backwards-compatible, no new URL/storage.
3. Test default and opt-in lookups, empty recovery, same-tab reload, stale selections, dish scope, unrelated drink selection, old data without options. Review UI focus/44px and no prices, exact text/source/caution. Update active docs, increment revision, regenerate hashes, check catalog bytes and git diff.
4. Run full checks on immutable prior NY and exact candidate UTC; verify both CI zones and merge exact tested tree, Pages byte verification, live narrow browser scenario. No actual-device claim.

Ruling: preserve explicit incompatible service to show honest zero and offer "Show all services"; never silently switch to Lunch/Dinner. Mode matches a complete set of query words within one recorded choice or the request sentence, not multiple separate choices or safety disclaimer. Full dated record remains in disclosure.

Test record: initial eight red as expected. First green pass 7/8; diagnostic found "not-a-real-drink" actually matches an existing profile with roast-chicken pairing (1), so corrected new test fixture to unique zzzxxyyzz and assert actual 0 results before testing only-matching recovery; existing search unchanged.

Whole-branch review: immutable prior NY1236/1236 exit0. First full UTC 1243/1244: existing specials scope test found the new redundant hint had become the first .dish-lookup-note. Remove only that redundant visible hint; use the existing option scope for the checkbox description, retain original special note/selector. No test changed. Reverify existing scope and final full suite.
