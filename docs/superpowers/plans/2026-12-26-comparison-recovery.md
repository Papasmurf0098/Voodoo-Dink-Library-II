# Comparison interruption recovery implementation plan

Goal: preserve selected comparison, scoped original/recorded/pairing/tasting source, reading position and bounded keyboard focus after explicit navigation and immediate reload. No new UI or durable storage.

Actual live399 baseline, Dec26: shared Fortunate Son + Snake Oil Salesman route; Jump to original training builds focused summary, open, profile-scroll3475px; immediate browser reload closed disclosure, scroll2592px, summary at y1032 (offscreen) and focused Library. Same app runtime in 404. Pagehide-only flush documented as potentially too late in existing collection code. Not a physical device test.

1. Red tests: explicit source jumps must write current history checkpoint before debounce and recover exact source focus/disclosure on fresh mount (recorded heading, training summary, overview jump, selected pairing/additional tasting); ordinary scroll remains coalesced. Preserve stable comparator and route.
2. Implement bounded semantic comparison focus token inspection and restoration in js/app.js. Exact known targets only; not arbitrary CSS or persisted text. Existing incoming shared heading and compare-open-profile remain compatible. Safe fallback for missing/closed control; don't reopen a manually collapsed source or change user search/filter.
3. Save explicit comparison selection, clear, compare-only dish, source jump, recipe-version shortcut, candidate scope/paging and intentional native comparison disclosure before debounce. Continue coalescing ordinary scroll/typing; flush on visibility hidden and pagehide without altering other state. History failures remain best-effort and in-memory.
4. Run red→green and focused existing comparison, scroll coalescence, recovery, shared-link and UI tests. Preserve all four data files and prior reference objects.
5. Run full NY/UTC and Node CI; validate GitHub tree and Pages; re-run actual same-tab immediate browser reload and narrow-layout smoke. Document measured result and any residual limitations.
