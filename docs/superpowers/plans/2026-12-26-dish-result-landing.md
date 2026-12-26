# Selected dish result landing

**Goal:** Correct measured offscreen focus when a normal dish finder choice closes the disclosure; provide direct access to the exact scoped drink results without scrolling through source/context sections.

Actual published 505, desktop CSS 320×568: choosing Famous Cornbread from home search left the native selector focused at y−832.52 (root16) / −3218.92 (root32), dish name y−488.78 / −2567.17 and large-text result count y−460.45. This confirms a genuine focus/scroll defect, not actual device evidence.

**Architecture:** Make the existing selected-dish name a focusable semantic heading using the same visual typography. For ordinary lookup only, focus and scroll to it; leave special-note heading navigation unchanged. Immediately adjacent, a single scoped count/action uses the existing result heading and scroll helper; no new state, routing or filters. Update count in place without destroying contextual disclosures. Disable and remove stale count during pending main search, hide during study, guard stale/hidden/profile actions.

- [ ] Red: ordinary choice, native semantic heading/focus/scroll, scope and exact result action, count update without replacing evidence, no matches and pending study guards.
- [ ] Minimal JS + CSS with existing dish state/rendering, native source links and special handling intact.
- [ ] Green/adjacent tests, exact data unchanged, both CI zones, hash manifest and Pages. Actual simulated narrow normal/doubled text: visible focused title, result jump visible & no overflow/short targets; verify named special still exact. 
