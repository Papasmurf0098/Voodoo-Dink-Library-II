# Private Venue Observations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (no separate subagent requested). Steps use checkbox syntax.

**Goal:** Let the user record small dated private venue observations beside existing label checks and explicitly export/import those records, without changing public research or shared output.

**Architecture:** Existing storage.js exposes validated immutable per-record storage and separate backup parser; existing app.js renders optional label-check profile disclosure and local controls. Per-record immutable UUID keys avoid overwriting unrelated notes across tabs; same-ID collision refuses write and exact delete/Undo preserves data. Local snapshots are fail-closed on unreadable or invalid data. No dependency, backend or new offline module.

**Tech Stack:** Static ES modules, localStorage, cryptographic UUID, existing JSDOM test fixture, GitHub Pages.

**Spec:** docs/superpowers/plans/2026-12-30-private-venue-observations-design.md

## Global Constraints
- No public catalog, price, strength, training, provenance, food, pairings, shared URLs, service/reference copy or study changes from private notes.
- Local-only, no telemetry/API/backend, no guest personal content; user-entered date/short notes are personal observations, not verified venue evidence.
- Existing Saved backup v1 format and imports unchanged; separate explicit private backup; unknown IDs and existing notes preserved.
- Native keyboard and responsive iPhone-first, 44px controls, optional and no onboarding.

## Review Focus
- Invalid/racing UUID and differing bytes: fail refusal, never overwrite; append unique IDs independently. Task 1.
- Malformed/unreadable data, storage quota, interrupted import: preserve prior records, return explicit partial/retry status. Task 1 and 3.
- Alias or unknown catalog ID: project known aliases, preserve unknown backup note rather than discard. Task 1.
- Profile/back/navigation/storage event with unsaved input: do not steal focus or silently discard draft; explicit save and read-only export. Task 2.
- Public shares/copies and old backups must never expose or absorb notes. Task 2 and 3.

## Task 1 — immutable storage and explicit private backup
Files: js/storage.js, tests/venue-observation-storage.test.mjs.
Interface: createVenueObservation({profileId,checkedAt,note},now,id), readVenueObservationSnapshot(storage), appendVenueObservation(record,storage), removeVenueObservation(record,storage), projectVenueObservations(records,entries,profileId), createVenueObservationBackup(records,now), readVenueObservationBackup(text), importVenueObservationBackup(text,storage).
- [x] Test invalid UUID/date/timestamp/profile ID/note/control chars/bounds; valid leap day. Unique per-record keys, identical replay dedup, different same id refusal, independent append, exact remove and undo, unreadable storage and quota.
- [x] Test separate backup format and dedup/collision, unknown ID retention, aliases project without mutation, import partial failure preserves preexisting and reports inserted count, old saved backup remains exact.
- [x] Observe red; implement minimal pure functions; tests both TZ; checkpoint. No UI until Task 2.

## Task 2 — optional on-profile observation workflow
Files: js/app.js, styles.css, tests/app-private-venue-observations.test.mjs.
- [x] Render a native optional disclosure only for unresolved label-check or an existing note; date default venue day, local-only copy, short note input, save explicit, list chronological personal observations with date.
- [x] Test save/reload and no change to catalog, source, label state, public reference copy/share or Saved/group; notes never injected as HTML, label and draft recovery across navigation; storage change refresh without destroying active draft.
- [x] Explicit delete exact immutable record and undo; test stale refusal, storage errors and focus. Style responsive and preserve all existing label-check controls. Red/green both zones and checkpoint.

## Task 3 — explicit private export/import controls
Files: js/app.js, styles.css, tests/app-private-venue-observation-backup.test.mjs.
- [x] Separate disclosure controls: Export my private observations (contains personal notes) and Import private notes, never mixed with generic Saved backup, clear partial/count/duplicate/unknown/malformed status.
- [x] On import present validated summary and local-only notice; merge without overwrites; tests no external destination and old backup behavior remains exact.
- [x] Read-only fallback when storage unavailable, no fake saved claims. Synthetic partial merge, late file read after closing/reopening, conflict and explicit cancel coverage. No real private data in repo/tests.
- [ ] Verify final candidate in both zones, complete exact CI, Pages and real synthetic phone fixture. Record actual-device limitations.
