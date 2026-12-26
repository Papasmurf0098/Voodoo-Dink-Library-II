# Jump to shared pairing results

Goal: make the existing two-dish result deck accessible immediately after choosing the second dish, without skipping native select keyboard controls, changing filters, or adding new pairing content.

Actual published 515 Chrome CSS320×568/root32: choose Roast Chicken + Famous Cornbread from existing individual search; second selector y599.41–663.41, count y922.97–1085.34, first card y1742.25 (1078.84px from selector bottom) and six-card deck 15475.78px tall. At root16 after scale reset the count y75.72 and first card y370.97, selector bottom −1.17 (372.14px gap). Existing native selection remains as-is; a single precise counted result shortcut next to it jumps to focusable semantic shared-results heading, with a reciprocal return to the second selector. No-match scope/recovery and separate nonalcoholic workflows unchanged. Hide shortcut and heading/back on pending, study, unavailable, closed, or no matches; stale pair guard. No new data or history route state.

- [ ] RED exact results focus/scroll, return/route preservation; stale/pending/study/no-match guards; relative wrap-safe layout.
- [ ] Minimal markup/js/style and accessible heading. Preserve all existing cards and reasons.
- [ ] GREEN focused + adjacent tables, verify release hashes and data/provenance identity; remote exact checkpoint, both CI, Pages and actual narrow measured results.
