# Purple marble and rotary drink index

Design revision: October 3, 2026.

## Presentation

- Generated amethyst marble supplies irregular stone detail. Layered gradients create a polished reflection without moving the background. Aubergine surfaces keep labels readable; warm yellow appears on collection controls, selected edges and the primary entrance link.
- The entrance replaces the flat tray hotspots with four photographic collection cards on a rotary stack. Native links still open collections, including modified clicks. Other drink families remain directly available in the collection navigation.
- Library → collection → category → drink is visible as a breadcrumb. Category selection has its own title and history entry. The root library shows collection navigation first, revealing category choices after choosing a collection.
- A drink profile contains Overview, Food pairings, and Accuracy & sources section controls. Returning from the profile preserves the collection's loaded cards, focus and reading position.

## Research applied

[W3C ARIA carousel pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) and [W3C carousel tutorial](https://www.w3.org/WAI/tutorials/carousels/): user-controlled navigation, named previous/next buttons, a labeled carousel and slides, a polite status announcement, and exclusion of inactive slides from keyboard and assistive-technology navigation. There is no automatic rotation. The arrow buttons retain focus. Arrow keys, Home and End work while focus is inside the index; swipes do not replace ordinary vertical scrolling. Reduced-motion preferences remove transitions.

[Nielsen Norman Group breadcrumb guidance](https://www.nngroup.com/articles/breadcrumbs/): show the hierarchy and parent destinations while keeping primary navigation available. Breadcrumbs are ordinary links with an identified current page, and profile breadcrumbs identify the drink's actual collection and category.

## Verification

- `npm run check`: JavaScript syntax checks and the full test suite.
- New interaction coverage checks rotation and wraparound, inactive-slide focus exclusion, arrow-key focus recovery, horizontal versus vertical and canceled pointer gestures, profile section controls, breadcrumb navigation and browser Back.
- Existing tests cover search, filters, saved profiles, deep links, profile return position, offline installation and data integrity.
- Generated marble and existing card photographs inspected directly. Responsive CSS includes desktop, tablet and narrow mobile layouts; the marble image is 1536 × 1024 WebP, approximately 284 KB.
- **Rendered desktop/mobile visual QA remains pending.** This environment has no installed Chromium; the official browser download returned an unavailable page, and the cloud browser cannot access the local preview or shared HTML files. No screenshots or browser-layout measurements are claimed.

The change does not modify drink data or tasting/pairing research.

## December 24 · responsive QA fixture

To move beyond DOM tests and a fixed desktop viewport, `tests/browser/layout.html` embeds the unmodified public library at three CSS viewport widths (320, 390, 768). The fixed starting scenarios are public catalog/dish/profile URLs, and the fixture only reads rendered geometry when Measure current layout is clicked. It does not inspect storage, collect profile content, submit requests, or add runtime code, assets or cache dependencies. Compare document width, scroll width, selected container geometry and short visible controls. Intentional contained scrolling is classified separately; short-control counts are diagnostic, not accessibility conformance. The iframe is desktop Chrome with real CSS media queries, not an emulated or physical iPhone, native touch, VoiceOver or installed-PWA run. After a fixture-only deploy, observe the measurements and fix concrete issues in the next functional cycle.

### Actual narrow-browser baseline (PR #18, December 24)

The fixture deployed with 336 tests and no app runtime changes. At 390 CSS px (375 document width due desktop scrollbars) library home and expanded comparison had no measured horizontal overrun; at 320 CSS px (305 document width in library), home, expanded Refine, dish-filtered results and revealed study were also within their containers. In an open profile, document width was 320 and the vertically scrollable pane had 305 available content px. Big Lebowski's non-shrinking strength item was 288px inside a 265px hero (23px overrun); the reading pane scrollWidth was 308 vs 305. The same overflow persisted with the original build comparison expanded; screenshot showed a horizontal scrollbar. At 390 comparison no overrun. The long Angel's Envy name fit horizontally but consumed 238px of heading height at 36px font / 39.6px line height, width 265px. Menu link target was 30px tall and Source details disclosure 35px. The card title button's shorter text-box measurement is not a target defect because its absolute pseudo-element covers the card, with separately layered Save control. Filter checkbox rows have larger wrapping labels; do not enlarge only the native checkbox. 768 CSS-px dish view also had no overflow. These measurements are desktop Chrome iframe geometry, not physical-phone or accessibility-compliance tests.
