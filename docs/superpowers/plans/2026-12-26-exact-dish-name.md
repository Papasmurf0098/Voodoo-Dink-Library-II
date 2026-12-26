# Candidate 807 — Opt-in exact dish-name match

## Problem
Actual data and regression tests exposed valid ambiguity: Brunch "Watermelon Salad" yields four rows because three Benedicts list it as a side, and Dessert "Beignets" yields two because Holy Sunday contains beignets. Ordinary component search is useful and must not be changed. But a server who wants one exact dish's price/details currently has to devise a unique phrase or study unnecessary cards.

## Approach
Inside existing Find a dish, if the current ordinary query uniquely equals a documented canonical name or alias and several scoped matches exist, provide one conditional action "Only [exact name] (1)". It does not appear for partial queries, ambiguous names, option-only corpus, exact with just one result, or normal empty broad browse. On activation, same action becomes "Show all N matching dishes". The precise local stable ID restricts the existing list, price practice and menu-detail practice (not the shareable global drink selection or source terms). No new dashboard or persistent storage. Exact scope is explicit and optional; returning to broad matches restores original query/service/matching-only counts.

## Design constraints
- Resolve unique normalized canonical/recorded alias from listed dishes. Match using entire normalized query; never default to first candidate or infer from components. If same exact normalized label maps multiple IDs, hide control.
- Same-tab local checkpoint records optional exact ID, validated against current query and actual food roster; reset for different exact query or switching to option-only. Service and matching-only filters may narrow to zero; preserve exact ID and provide deliberate broad-match recovery rather than silently showing unrelated items. Existing source-scope prices and special-day context stay exact.
- Centralize local dish candidate computation using current query, service, matching-only, options-only, and exact ID. Reuse for rendered rows, prospective service counts, practice pools and stale row activation. Exact mode hides clue in study, returns focus and original exact roster. No extra storage/URL parameters.
- User must consciously activate exact filter. Query normalizer and aliases remain existing semantics. Explicit source guards, no data changes. Price and details independent checkpoints and fingerprints remain exact.
- Benchmark same 801 synthetic sequence; all unchanged default prior count+label traces. Actual narrow browser one click exact Watermelon, one exact details card no invented ingredients, Beignets one card $12.99 Lunch/Dinner after use of exact filter, broad recovery retains scope and query.

## Tests
1. Default Brunch Watermelon four, button only exact; after click one exact row/one details action/no price (no explicit brunch rate); reset four and same source terms. Dessert Beignets two to one, same combined price card. No button for 'oyster', sole named result, or option corpus.
2. Exact scope controls both detail and price practice and does not alter global beverage URL, matching-only semantics, existing source fingerprint; when active practice query changes incompatible roster pause, not discard.
3. Stale/forged exact action and stale hidden related row cannot change chosen dish or start wrong practice. Changing query to unrelated clears exact; selecting service where exact isn't present remains explicit zero/matches recovery; no silent broadening.
4. Optional food unload/recovery and same-tab reload preserve exact stable ID only when valid; mismatched forged checkpoint rejected. Scope button focus restores and button hidden during study; no overflow/short targets.
5. Full baseline/CI in both timezones and exact live files.

Review: Prime Rib Thursday is both a program name and a stored alias of one dish, while exact program results also include the tomahawk. Exclude program labels and recorded program note headings from exact-name actions. Pending global search must return before settling a stale hidden control. Both red-to-green tested; delayed optional food lookup restores only valid exact ID.
