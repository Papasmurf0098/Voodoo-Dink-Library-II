# Nightcap Library — Remastered Architecture

## Original creative vision

Nightcap Library began with three unusually strong product constraints:

1. **Premium tasting reference, not a database dashboard.** The user should experience the collection as a curated library rather than a table of records.
2. **Tasting-first information hierarchy.** Aroma, flavor, body, finish, strength, origin, and pairings belong in the primary reading path. Research methodology belongs behind that layer.
3. **Uncertainty-aware data.** Product-level facts, family-level profiles, ambiguous menu names, batch variation, private barrels, and release-dependent strength must be represented honestly rather than normalized into false precision.

The first implementation solved the data problem well but expressed the experience as a conventional dashboard: hero metrics, filter chips, paginated cards, and a separate detail page. The remaster keeps the data contract and replaces the interaction contract.

---

## Remaster goals

### 1. Continuous browsing

The library and profile should feel like one space. Opening a drink does not destroy the current search/filter context. A profile sheet moves over the catalog and closes back to the exact browsing state.

### 2. Physical-library metaphor

Family navigation behaves like filing tabs rather than generic pills. Cards are intentionally restrained, slightly dimensional records rather than glossy ecommerce tiles. Motion should suggest a card or file being pulled forward.

### 3. Faster information retrieval

Search is local and immediate. Users can narrow by family, category, confidence, pairing availability, and caveats. Search includes tasting and pairing language, which means queries such as `blackberry`, `wheated`, `port`, or `brisket` can find useful profiles.

### 4. Personal utility without accounts

Saved drinks, recent history, density, and sorting preferences use browser storage. The app stays fully static and private by default.

### 5. Progressive capability

The application remains useful as a plain static site. Enhancements such as offline caching, Web Share, clipboard copy, and local preferences activate when the browser supports them.

---

## Why native ES modules instead of React

React was considered because the original single-file renderer had grown large. The remaster instead separates responsibilities with native ES modules.

For this project, that gives the relevant benefits of a framework without introducing a build toolchain:

- GitHub Pages still serves the repository directly;
- no dependency installation or version maintenance;
- no hydration/runtime framework overhead;
- catalog data stays external and independently editable;
- browser history and URL state remain explicit;
- modules can later be migrated into React, Preact, Vue, or another framework if application complexity actually requires it.

The decision is therefore not “never React”; it is “do not pay framework cost before the product needs framework semantics.”

---

## Application layers

### `data/drinks.json` — normalized content layer

The catalog remains a normalized master dataset. It owns truth and provenance, not presentation.

### `js/catalog.js` — query layer

Responsibilities:

- enrich records with a precomputed search surface;
- derive family/category facets;
- filter and sort locally;
- compute catalog statistics;
- score related profiles using family/category/producer/style/tasting overlap.

### `js/storage.js` — persistence layer

Responsibilities:

- saved profile IDs;
- recently viewed IDs;
- sort/density preferences;
- graceful fallback when local storage is unavailable.

### `js/app.js` — interaction/view layer

Responsibilities:

- application state;
- URL state and browser history;
- search/filter interactions;
- family/category navigation;
- catalog rendering;
- profile rendering;
- saved/recent state;
- random discovery;
- share behavior;
- keyboard controls.

### `styles.css` — experience layer

Responsibilities:

- family-reactive color tokens;
- filing-tab navigation;
- catalog deck/card depth;
- profile-sheet transitions;
- responsive layouts;
- reduced-motion support.

### `sw.js` — offline enhancement

Caches the application shell and drink catalog. The site remains a normal web app if service workers are unavailable.

---

## State model

Transient UI state:

```text
query
family
category
confidence
pairingsOnly
caveatsOnly
scope (all | favorites | recent)
sort
density
visible result count
selected drink id
```

Durable local state:

```text
favorites
recent profile history
sort preference
density preference
```

Shareable URL state:

```text
?q=
&family=
&category=
&confidence=
&scope=
&pairings=1
&caveats=1
&sort=
&drink=
```

The URL intentionally excludes purely presentational details such as visible-result count.

---

## Profile information hierarchy

1. family + category
2. name
3. subtype / varietal and key style badges
4. strength
5. producer / origin / proof / style facts
6. aroma and palate
7. body and finish
8. pairings
9. signature traits
10. related discovery
11. accuracy and source context

Research remains present, but it no longer visually competes with the drink itself.

---

## Accuracy and uncertainty rules

- Do not manufacture placeholders for missing fields.
- Prefer `strength.display`/`abvDisplay` when the source is caveated.
- Keep exact proof separate when available.
- Preserve batch, barrel, release, private-barrel, and market variation.
- Preserve source-name normalization through `sourceRecord`.
- Keep confidence and ambiguity visible in the accuracy panel.
- Search may use normalized tags, but display should favor human-readable values.

---

## Performance strategy

The catalog is loaded once and normalized in memory. Search uses a precomputed lowercase surface on every record. The UI initially renders a bounded result set and extends it in place with “Show more,” avoiding both heavy full-catalog DOM rendering and disruptive numbered pagination.

There is no framework runtime and no build artifact. The service worker caches the static shell after first load.

---

## Future-compatible extension points

The remaster intentionally leaves clean seams for:

- high-fidelity family/background photography;
- per-product bottle or glass imagery;
- richer faceted filtering;
- collections beyond a single saved list;
- PWA icons/install polish;
- source-link objects instead of source-type text;
- generated static profile pages for search indexing;
- import/research tooling that writes back into the normalized JSON schema.

These can be added without rewriting the catalog contract.

### Optional study mode

`js/app.js` derives the eligible practice pool directly from the filtered catalog (High/Medium confidence, reviewed non-partial/non-unresolved flavor evidence, valid evidence link, meaningful palate notes). A round samples up to ten unique entries without replacement; only the current answer is revealed. Scope and source caveats remain visible on reveal. The study panel temporarily hides the normal results; comparing eligible ID sets ends a round if the underlying selection changes. All state is ephemeral, with no new storage schema, network request or route parameter. Keyboard focus moves to each question/answer and returns to the start button on exit.

### Cache integrity

`js/data-schema.js` is a small classic-script compatible validation boundary: the catalog ES module imports it and the classic service worker uses `importScripts`. Family identifiers and raw structural checks are shared; only the app normalizes validated data. It is a required precache asset. The worker validates the required cached set before activating (shell markers, shared data shape, manifest and asset MIME types). Runtime fetch validation happens inside the response deadline; failures/invalid successes use the retained cached copy. Optional install downloads have a 3.5-second concurrent deadline and never block solely because an optional resource stalls. A valid PDF range response passes through uncached. Whole-document offline PDF behavior remains as before. This is not cryptographic release matching, full syntax/media verification or a guarantee of atomic network releases. Increment the worker version when shell/schema assets change.

### Dish-focused context

The library's existing canonical dish filter is the single context for card previews, Service brief, pairing detail order and comparison. `selectedPairing(entry)` returns the exact dish-ID match, not an approximate name or the first pairing. The existing stored reason and `pairingGuidance` are rendered unchanged; a missing selected match is explicit and the unfiltered experience keeps its original pairing summaries. Reordering uses a copied array. No data, routes, storage keys or menu availability claims change.

### Keyboard and focus continuity

The existing preferences record now has optional boolean `shortcuts` (legacy/malformed values default on). Explicit changes and cross-tab preference sync preserve sort/density and update shortcut hints. Character shortcuts do not activate while typing; random shortcut is also suppressed during study. Refine's Escape dismissal restores its toggle. Library rebuilds capture focused card identity and control type, then restore the same control or nearest remaining one, falling back to result count. The modal's tabbable set excludes disabled, hidden, inert, negative-tabindex and closed-details descendants (except summary); outside Undo is inert while a profile is open. Stable bookmark names include the drink and `aria-pressed` reports state. These are keyboard/DOM checks, not native assistive-technology certification.

### Review provenance

`js/provenance.js` partitions the existing source array by exact `flavorCheck.checkedAt` plus explicit `evidenceUrls`, preserving every source record, including repeated URLs at different dates. Historical/other records are sorted by recorded access date without mutating the data. Missing matching records and recorded access limitations are visible; no source is promoted by URL alone. Accuracy & sources shows the latest group first and prior evidence in an expandable history; the nested disclosure joins the existing per-profile browser-history snapshot. Study uses matching retrieved dated records, requiring the evidence URL set to have corresponding records. This is evidence display, not automatic source re-verification. The module is part of the offline required set.

### Rendering cost and identity

Each full library redraw obtains one fresh filtered/sorted result array and passes it into the header/count, deck, study eligibility and random-button state; no cross-state result cache. Study source partition results are memoized by normalized entry object identity in a WeakMap, because catalog records are immutable after boot. Family/category controls and filter chips skip identical rerenders. The visible card IDs and selected dish define the card-deck identity: unchanged cards retain DOM/focus and bookmark controls update separately; a genuine load-more appends only if the old visible IDs match the new prefix. Empty-state markup and load-more buttons are retained when unchanged. Clicking Show more while a query debounce is pending finishes the new query first, preventing mixed old/new cards. Any future catalog replacement/shell rebuild must reset the render identity caches. See METRICS.md for reproducible synthetic measurements.

### Optional saved groups

A separate device-local storage record (`nightcap:v2:saved-groups`) contains arrays of named canonical-ID memberships. Names use case-insensitive normalization, with 24 groups, 36-character names and 512 total memberships. The group selector applies only to Saved and intersects the existing filters, therefore Discover and source-backed Study reuse it. Selection sits in local browser history state, not URL/share links; group names never enter the public catalog. Removing a bookmark makes group membership dormant until re-saved, and removing a membership never removes a bookmark. Current saved memberships are an optional `groups` extension of the existing version-1 backup; both old and new files merge, invalid extension data is rejected before mutation, and dormant unsaved memberships are not exported. A failed group write stays in memory, with pending add/remove/merge operations replayed on storage events rather than discarding local work. A capacity conflict prevents overwriting the other tab and prompts backup. Concurrent multi-tab writes are still local-storage event synchronization, not a distributed transaction. Native phone file-picker/datalist/VoiceOver testing remains pending.

### Strength evidence and sorting

The optional public collection filter `strength` accepts only `reference`, `menu-nonalcoholic`, and `unconfirmed`; clear/reset and dish navigation remove it like other filters. Catalog helpers classify from explicit strength confirmation plus numeric validity, not family, tasting notes, a missing value or archived ABV. Menu-designated drinks may have a recorded 0% or no numeric value (mocktails), which is not a laboratory claim. Reference sort uses the unchanged numeric validity rule, with unknowns last in both directions; only when actually sorted by ABV does the result summary count numeric and missing values within the filtered set. Card and profile scope labels are derived from the same classification. No measured venue-pour or per-serving dose claims. No changed catalog data, storage keys, private collection link scope, or comparator ordering.

### Text training references

The existing offline-required `js/build-sheets.js` maps each of the 25 supplied PDF pages to a separate text reference with source kind, ingredients, build, ice and presentation. Source wording is retained with line-break and punctuation normalization; missing units, differing batch measures, historical versions and known menu conflicts remain explicit. No amounts are calculated, and the text never replaces the existing active catalog ingredients or PDF. The optional Training build chapter opens a native disclosure after Service brief; it is included only for a mapped source. Existing profile history snapshots preserve the open state and save it synchronously before navigating to another profile, even when a toggle event is queued. The original PDF remains available; text is part of the existing required JS module so no extra offline request is needed. Local optional verification: `node scripts/check-build-transcription.mjs` compares normalized lines using Poppler, separately from the standard cross-platform suite.

### Coherent offline release

The current worker embeds generated SHA-256 hashes for 18 unique assets: all required shell/assets/JS/catalog/manifest/icons (root and index share the same bytes) plus optional food data. `scripts/update-release-hashes.mjs` deterministically updates the committed block and derives the cache ID from both worker implementation and protected file bytes. Run it after any runtime edit; `npm run check` rejects stale generated hashes without altering files. No hosted build step or runtime packages. Installation requests bypass HTTP cache and validate content type/schema and exact bytes before the worker may activate. An existing active worker continues serving its validated pinned snapshot, including online requests, until its clients close. Cache misses require the matching bytes; a syntactically valid but wrong release receives a recoverable 503 rather than substituting a different version. Optional photos/PDFs remain network-first; PDFs are not pinned and partial responses remain uncached. The old active cache is not removed by a rejected install, and cleanup remains scope-limited. The library registers with `updateViaCache:'none'`, announces a waiting update rather than forcing reload, and the new worker avoids skipWaiting when another release is active. See [Service Workers lifecycle spec](https://www.w3.org/TR/2026/CRD-service-workers-20261208/) and [Chrome lifecycle guide](https://developer.chrome.com/docs/workbox/service-worker-lifecycle/). Initial uncontrolled loads and the transition from a prior network-first worker are not fully protected; actual browser lifecycle and physical Safari installation still require release verification.

### Training PDF cache continuity (cycle 15)

The 25 exact training PDF URLs from `COCKTAIL_BUILD_SHEETS` now join the generated pinned release manifest (43 unique assets total), but are not part of REQUIRED/OPTIONAL installation requests. Opening a mapped original through the installed worker fetches the full PDF without Range, validates MIME, complete HTTP status and exact hash, and caches that whole representation. Even a first Range request follows that path; valid single ranges are sliced from the exact full bytes with 206, content-range and length. Unsatisfiable ranges return 416; malformed, multirange and conditional range requests return the complete representation, an allowed fallback under [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#name-range-requests). No partial or different version is accepted as a whole copy. Before scoped old-cache cleanup, activation copies only previously downloaded PDFs and optional food that still match the current hashes. No network requests or blanket PDF download occur during migration. A write/quota failure preserves the old scoped cache; runtime can verify and serve the retained asset and retry copying it. Other applications' caches are never read or deleted. Real iPhone PDF viewer/range behaviour, device storage eviction and first uncontrolled loads remain limitations.

### Training build study

An optional second start control appears only if the current filtered collection contains a mapped original training PDF with transcribed text. The existing study panel, ten-card sampling, skip/reveal/finish, focus recovery and non-persistent state are shared; selection key is derived from the appropriate eligible pool (tasting evidence or exact build-sheet mapping). Build answers render the same source reference component as the profile, including page, historical status, caveats, separated ingredient and batch quantities, ice, garnish and original link. Drinks without supplied original pages are excluded; no taste confidence is inferred from the training source. Pending query is applied before either study starts. Saved and private Saved groups intersect the pool via the existing selection, and no new route fields, writes or study history exist.

### Separate training search namespace

Normalized entries optionally have a training-only search index derived exclusively from the exact build sheet name/aliases, source title/kind and its four transcribed sections. `trainingOnly` is an opt-in collection filter (`training=1`), not part of a shared profile URL. In this mode unmatched/missing sheets are excluded, the existing family/Saved/group/dish/strength filters still intersect the source results, and ordinary catalog search/ranking remains independent. Cards replace their tasting preview with the source page and up to three matching labelled source lines; the card render identity includes normalized training query, so the same entry under a changed source query does not retain stale lines. Opening a mapped result focuses its open training disclosure, while history navigation keeps existing restoration logic. An empty ordinary query result can switch to the training-only namespace without changing the query. No new catalog claims or runtime dependency.

### Searchable food lookup

The native dish selector remains available. Optional Find a dish uses a separate, transient search over active dish name, documented components and service; exact/prefix name ranks first, then other identity/component matches, no added food facts. Results render in initial batches of eight, with explicit show-more and focus continuity. `deriveFacets` counts unique drink IDs per recorded dish, so lookup and selected-dish summaries show full-library reviewed suggestion coverage, not a claim about current availability, ingredient absence or remaining filtered results. Choosing a canonical dish uses the same existing route and intersecting drink filters; the empty-result recovery can clear other filters/scope while retaining the chosen dish. Food load failure hides lookup until retry succeeds. No additional persisted state, URL data, calls or dependencies.

### Diverse reviewed pairing examples

`pairingExamples` selects a deterministic maximum of five illustrations from the already filtered drink results and exact dish-ID suggestions. It requires menu-listed profiles and High/Medium confidence with resolved, non-partial latest review status. It prioritizes one reference in each available service style (menu-designated non-alcoholic, wine, beer/RTD, cocktail, whiskey/spirit), then different categories and non-identical existing reasons; where multiple categories exist it caps a category at two. Within an eligible group higher recorded confidence then alphabetical ordering breaks ties, not an asserted food compatibility score. The optional disclosure only appears for larger sets with at least three examples; original result order/count and all existing links remain unchanged. Each example renders existing tasting preview, exact pairing reason and contextual caution, and opens the profile. It is hidden during recall practice so answers are not exposed and retains focus/reading state on return. No new source facts, recommendations of consumption amount, or ranking of actual venue quality.

### Recorded beverage menu sections

The existing menu-section route and prospective counts support the original cocktail sections plus exact source-marked wine programs. Explicit, dated membership lists are kept in the catalog helpers and source ledgers; older route keys are unchanged. The selector presents relevant family options and retains the selected section when a different family makes it incompatible, so it can be cleared deliberately. This layer does not modify beverage identity, strength, availability or stored user preferences. The service brief uses the existing contextual profile browse/return workflow, with the origin family preserved.
