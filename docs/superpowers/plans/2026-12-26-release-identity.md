# Page and offline cache revision implementation plan

Goal: let the owner distinguish a live installed page from an older cached edition after repeated observed update banners. No new backend, monitoring, permanent storage or dependencies.

Baseline: actual Chrome QA repeated “Library update ready” with older cached content until closed/reopened; footer Check offline files reports controlling cache exact-file verification but does not report its edition. User previously reported perceived failure of scheduled updates. Current app has no visible human-readable revision.

Design:
- A single literal APP_REVISION=414 in js/app.js (update each meaningful runtime release by actual planned cycle number). Unobtrusive “Page revision 414” in existing footer and catalog-failure view; public Release notes link. It describes loaded app JS, not latest deployment or cache verification.
- update-release-hashes.mjs reads and validates literal positive safe integer, includes generated RELEASE_REVISION in existing sw.js block; actual exact RELEASE_ID remains tied to hashed runtime. No extra asset/network requests.
- Existing explicit worker CHECK and REPAIR response includes controlling cache revision and full hash. Current page reports “Offline cache revision N (build abcdefgh)” with exact counts; mismatch qualifies evidence to old worker and tells user close/reopen, never describes other edition as this page verified or offers repair solely to fix update mismatch. Legacy/malformed metadata keeps honest counts but reports revision unavailable. Existing controller-change invalidation stays intact.
- Tests before code: visible page label/source, current/older/newer cache same and partial cases, legacy invalid and stale reply; worker real-cache check/repair metadata, generator identity consistency, 44px layout and no new cache inputs. Full NY/UTC, exact tree and CI; Pages and browser mobile-size revision/offline check. No actual installed physical iPhone claim.
