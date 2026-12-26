# Direct shared drink inspection
Goal: reduce lookup effort for the existing long two-dish shared lists without changing pairing meaning, ordering or filters.

Baseline: actual 789 narrow desktop at 320×568/200% text, roast chicken + cornbread shared count 93, initial six cards 15,475.78px tall. Exposing all requires up to 15 expansions. The current catalog has nine unordered dish combinations with at least ten shared profiles.

Approach: an alphabetical native select plus deliberate Open action before the shared cards. Unlike rendering every card or switching to a global name search, this exposes exactly the current intersection in existing context. Only show it above the existing six-card page size. No new public route field, persistent storage, dependence on internet, or data edits. Existing live catalog stays authoritative.

- [x] Test-first: exact 93-name roster, late Casa San Matías target not in initial six, no navigation on change, correct two reasons and exact return.
- [x] Test-first: hide stale picker during debounce, clear unavailable choice, no shortcut for six or fewer; pending query focus must remain on usable collection target.
- [x] Implement in js/app.js with renderTableDrinkPicker and validTableDrinkPicker; reuse current shared matches, private history checkpoint and existing profile selection landing. Wrap-safe native controls in styles.css.
- [x] Cover specialized tasting source, 790 both-dish scope, nested history return, same-tab reload, copied public route, optional food retry, changed/forged selection and unchanged sort.
- [ ] Run focused and full checks (NY baseline, exact UTC candidate), preserve all data/mirror and prior tests. Review layout and keyboard focus.
- [ ] Single exact Git tree, draft PR CI in both America/New_York and UTC, strictly verify head/tree/base, merge, Pages byte verification; exercise actual CSS320×568 doubled text, exact source and return. No claim of physical iPhone or installed disconnect.

Acceptance: select late matching profile without growing six existing cards or changing query, dish pair, sort, scope or source evidence. Name roster exactly matches reviewed shared intersection; no inferred strength, flavors or tested pairings. Recover safely on invalid selection or menu failure.
