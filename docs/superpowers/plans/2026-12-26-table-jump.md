# Two-dish pairing quick entry implementation plan

**Goal:** Reduce the measured 1002px (normal text) / 3097.109375px (doubled text) gap between the first dish selector and the native table pairing disclosure.

**Architecture:** Add a single conditional full-row shortcut immediately before the dish lookup, reusing the existing native table panel, same-entry history, secondary search, exact scope, and existing rendering. Moving the whole panel earlier would push primary dish content behind potentially many long shared cards; duplicating a panel adds state. Prefer the constrained shortcut rather than either alternative.

**Constraints:** No new data, filters, route, storage, menu scope, or evidence claims; hide for missing/unreviewed primary or unavailable optional food/study, disable during pending query, reject stale/profile clicks; preserve exact filters, selected second dish, and local secondary query. 44px minimum relative-text target with no clipping. Name the exact current first dish in the existing panel introduction and associate it with the secondary search; update on swap/restore. Focus the actual secondary search and bring it into view without animation.

## Verification
- [ ] Add failure-first DOM tests for primary eligibility, same-entry open/focus, current pair and query retention, pending search and study guards, optional food arrival/reload.
- [ ] Observe red before implementation; implement control beside selectors and integrate with current render/toggle and syncUrl.
- [ ] Verify focused table, filter, layout, and study tests; full CI both time zones, release hashes, exact remote tree, Pages byte checks.
- [ ] Actual Chrome 320×568 root16/root32 compare shortcut distance against 1002px/3097px; verify one activation, actual focus, unchanged scope, close/reopen, no measured layout errors.
