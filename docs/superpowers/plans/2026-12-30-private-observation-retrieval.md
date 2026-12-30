# Private Observation Retrieval Implementation Plan

> **For agentic workers:** use superpowers:executing-plans, no subagents requested. Each step test-first, independently recoverable, with an exact CI-tested public release only after the complete feature.

**Goal:** Make existing dated device observations retrievable through Saved, regardless of favorite membership, without polluting public search or shared references.

**Architecture:** Pure observation index projection in existing storage module, collapsed private Saved disclosure in current collection tools, same profile reader and private backup engine. Preserve exact raw record IDs/notes and use aliases only for display grouping. No new route or server.

**Spec:** docs/superpowers/plans/2026-12-30-private-observation-retrieval-design.md

## Task 1 — read-only index projection
- [x] Red: test known canonical + legacy alias, unknown IDs retained, checked date vs creation date, input immutability, counts, no note text in summary, deterministic sort; unreadable null distinct from empty.
- [x] Green: `summarizeVenueObservations(records,entries)` returns null when unreadable or `{total,profiles:[{id,name,count,latestCheckedAt}],unavailableCount}`. No favorite dependency, no stored writes, no private text/record identifier in result. Existing profile projection unchanged for valid catalog aliases.
- [x] Test both zones, existing observation storage, protected hashes and guide; checkpoint. No user-facing index before Task 2.

## Task 2 — visible only in Saved, grouped retrieval
- [ ] Red: Saved (including no bookmarks) shows collapsed local-only observation index; counts active independent of query/group; All/Recent not visible; unreadable is not zero; note text/literal strings absent from collapsed index, regular cards/search/URLs/shares.
- [ ] Green: render exact known profile summary as one button/row, most recent check date; explicitly chosen row opens existing reader at private disclosure; exact return restores row or safe summary if removed. No additional public query mode or stale private route.
- [ ] Cross-tab updates preserve open state and exact focus; no changes on read failure. Test native controls and narrow layout. Checkpoint.

## Task 3 — backup entry and unavailable observation recovery
- [ ] User can export/import explicitly from private Saved disclosure even when there are no favorites or label checks; reuse existing import parser and preview/merge/cancel state machine safely, no duplicate IDs. Verify existing per-profile path.
- [ ] Unknown profile records retained, visible only in explicitly opened private section, scope label and exact note delete/Undo; no silent reassignment. Test stale identity, unreadable, malformed, duplicate, partial retry, late reads after closing/navigating, no external sharing.
- [ ] Both zones, actual Chrome synthetic phone-width geometry and offline cache, full CI + exact deployment, document limitations. No real private data.
