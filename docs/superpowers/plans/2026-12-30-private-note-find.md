# Private Note Find Implementation Plan
> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans and TDD, independently checkpoint test-first batches.
**Goal:** Find a personal venue observation without opening unrelated profiles.
**Architecture:** Pure summary-only filtering via existing storage module, one private control inside Saved note disclosure, existing exact profile/return/backup flow.
**Tech Stack:** Vanilla JS, CSS, node:test/jsdom, static GitHub Pages.
**Spec:** docs/superpowers/plans/2026-12-30-private-note-find-design.md
## Constraints
No private query in URL, history, public copy, storage, or export; no note text/record IDs in summary result; no changes to public catalog, unavailable notes or backup semantics.
## Steps
- [ ] Write failing pure tests for case/accent matching of individual known notes and date/name, all terms, unknown exclusion, no note content in results, null storage.
- [ ] Implement searchVenueObservationIndex(records,entries,query), verify red/green and ordinary summary unchanged.
- [ ] Add failing app tests for two+ notes, filter, empty/clear, profile detour, scope/close reset, cross-tab change and unchanged backups/local data.
- [ ] Add one private filter control in Saved note disclosure and event guards; render only filtered summary, never raw input in attributes/history/copy. Use compact min 44px inputs and clear button. Keep matched row focus on return; never hide unavailable recovery.
- [ ] Run related suites in both zones, guide/hash/QA and full CI before merge. Verify published Chrome and cache. Record synthetic metrics/limits.
