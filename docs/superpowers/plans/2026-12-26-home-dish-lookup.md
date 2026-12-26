# Launch directly into recorded dish search

**Goal:** At actual Page499 Chrome320×568 home, dish lookup top1927px root16 and2533px root32; Enter library button bottom489/521px. No direct dish entry near home. A server looking up food rather than a drink should reach the existing dish search in one action.

**Architecture:** Add a small secondary “Find a dish” action beside the existing hero entry, reusing its existing native lookup, local query/service/only settings and private checkpoint. Opening focuses and scrolls real search field, never clears drink filters or creates a route. The alternative of a new dashboard/modal would duplicate state. Keep main Enter library CTA and make its fixed 13px text scale with root text; wrap both at narrow width.
**Constraints:** No new data, route, storage, scope, onboarding, or claims. Hide if food unavailable or during active study; reject stale/profile and pending-query activation. Maintain exact current lookup state and keyboard focus, 44px minimum.

- [ ] Red: initial focus and no route/filters changes; retained local search/filter after close/reload; delayed optional menu; search pending and active study guards; scalable CSS.
- [ ] Implement one hero action and shared visibility/expanded sync, no new menu.
- [ ] Related regression tests, explicit NY/UTC full CI and exact deployment; actual narrow offset and focus, no measured layout issues.
