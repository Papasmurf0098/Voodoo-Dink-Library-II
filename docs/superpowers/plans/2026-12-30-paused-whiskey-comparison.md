# Paused Whiskey Comparison Recovery Implementation Plan
> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans and TDD; steps are independently recoverable.
**Goal:** Surface valid paused exact category comparisons without remembering query wording.
**Architecture:** Derive finite canonical search from existing style-guide facts; validate the snapshot with existing study restore, then reuse existing collapsed search recovery UI and open action. No automatic practice or answer.
**Tech Stack:** Native JavaScript, node:test, jsdom, static Pages.
**Spec:** docs/superpowers/plans/2026-12-30-paused-whiskey-comparison-design.md
## Constraints
- Existing local session storage schema, bounded eight ordered pair slots, exact current source fingerprints, no raw query or answers; full collection only; preserve filters and local data; no extra dependencies.
## Review focus
- Reversed pair retains exact direction; prior raw query aliases are never persisted; active exact pair uses existing button; changed source, stale or hidden control rejects; private scope does not expose pauses.
## Steps
- [ ] Add failing app tests for two paused pairs after unrelated search/reload, explicit guide open, no auto drill, exact resume and stale/forged controls.
- [ ] Run tests to establish missing UI baseline.
- [ ] Export canonical pair-to-query helper from js/style-guides.js; implement finite validated paused rows and render in js/app.js near paused meal practice. Reuse guarded submit path, open exact guide after synchronous valid submit with focus. Render with refreshStudyLabels, hide on suspension; no extra persistence.
- [ ] Run new tests plus ordinary style, meal/ingredient recovery, copy/compact/recall, two time zones; full CI before merge. Verify real synthetic phone-width browser when published.
- [ ] Update docs, release hashes and checkpoint; commit independently.
