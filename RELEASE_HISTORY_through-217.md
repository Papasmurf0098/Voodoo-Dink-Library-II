# December 24, 2026 · cycle 103 (published)

## Candidate 217 · keep long profile headings readable in short narrow viewports

Observed in actual released PR73 desktop 320×568/200% fixture: the Veuve Rosé heading measured 60px text, 330px height, 431px reader height (77% occupied by title alone); no horizontal overflow. Existing narrow <=380px headline clamp used 1.875rem minimum, so reduce this display-only range to 1.5rem / 8.5vw / 2rem, preserving complete text/wrap and the >=1.5× enlarged-root heading hierarchy, unchanged wider layouts. Calculated at 320px: 27.2px normal text vs prior 30px; simulated 200% 48px vs prior 60px. Red→green CSS bound, initial exact-float assertion corrected to tolerance, 29 layout tests pass. Actual title height and layout require post-release browser measurement; no physical phone, accessibility-tree or Dynamic Type claim. No catalog or source changes.

## Candidate rounds 215–216 · honest selection count and round completion

215: Ordinary primary Study selection previously showed no eligible-card count while other study actions did. Show exact existing source-backed pool size before starting, e.g. 310 eligible cards from 359 full-catalog results, scoped Spirit marzipan 1, and zero if there are no eligible cards. No source or eligibility changes and no added control. 216: Last revealed card said Finish even when additional new or optional review cards remained. Label Finish round when either queue remains, preserve Finish when both empty; exact continuation and optional revisit semantics unchanged. Two targeted red→green tests, prior integrated 14/15 only stale ordinary-button label (corrected exact scoped 1), final 5/5 targeted. No catalog, source, food, persistence or queue logic change. Full final validation pending.

## Candidate 214 · independent-review stage checkpoints without replay or cross-scope loss

Exact one-stage pause was previously replaced when starting another additional review stage, even if the same profile IDs appeared. Store one bounded same-tab checkpoint for full additional references, aroma, palate/texture and finish, alongside the four primary slots. New snapshots record only an enumerated stage, existing compact selection/source signature and IDs, not source text, answers, query or scores. A legacy reference checkpoint lacking the stage remains separate until exact key or additive evidence proof establishes its matching scope; unrelated fresh rounds do not overwrite it, and only the matching slot is cleared on End. All broad/filtered old-version additive tests remain intact; 20 integrated tests plus old-format migration and eight-slot full-catalog reload green. Synthetic full-catalog measurement: 70,941 bytes across eight slots (primary 310/282/193/262; independent 73/63/73/60 eligible IDs), below existing 256 KiB checkpoint limit; each slot resumed after reload, no local storage writes. This is synthetic browser/DOM recovery, not user usage. No new control or primary catalog/source/food changes. Full final NY/UTC and deployment pending.

## Candidate rounds 212–213 · bounded independent primary-stage sessions and scope labels

212: Starting a second primary stage previously overwrote the first paused stage. Primary Aroma/Body/Finish now have one distinct bounded same-tab checkpoint each, with general/explicit Palate keeping the original slot. Exact stage/source key required; a previous 208–209 focused snapshot in the legacy tasting slot is recognized in memory and retained even when ordinary palate practice starts. Ending one stage does not discard another. Red→green multi-stage reveal/pause/reload/end test and explicit old-format recovery. 213: Existing scoped independent-reference Study/Resume action and study heading identify the selected additional aroma, palate/texture or finish before opening/revealing. Full additional references and ordinary primary palate wording unchanged; primary explicit stage heading matches its Study action. Red→green 10/8/10/5 Wine scope, existing exact stage reveal/return and modern/legacy additive replays. 26 integrated tests pass, earlier 9 plus legacy recovery pass. Full final validation pending. No catalog/food/source edits or new control; only bounded stage slots within existing session storage, no performance history.

PR73 rounds 210–211 LIVE: main 7f94bd74d9cb5c72658698325f1de77de4ad0e1b exact tree e22dc02a419ad908fb59b8dd5342302f8a6a9175 runtime 8204e547224e1c0f15fdc10f; final corrected NY/UTC 593/593 each, CI51765460134 Node22/24, Pages51765943141 all jobs successful and 17 public assets byte-identical. Actual desktop fixed 320×568/200% after own fixture close/reopen: Wine Refine predicted10, selectable additional references10 / aroma8 / palate10 / finish5. Searching white tea in finish yields one Veuve Rosé; profile shows finish first, actual issue date vs unreported sample date and 12.5% reference, not venue bottle. Moët comparison explicitly lacks separately reported finish; exact reference issue and ABV scope shown separately. Zero measured profile layout issues or short targets. 73 separate references, all prior 68 preserved; 360 stored/359 distinct,56 listed/59 stored,774 pairings,25 original sheets/237 lines,44 hashes. No physical iPhone/VoiceOver/touch, installed-disconnect or venue bottle claim. User notified.

## Deployed rounds 210–211 · five additional independently reviewed wines and safe recall

Five exact already-cataloged wines gained separate blind review notes; 68→73 references (21 Whiskey, 37 Spirit, 10 Wine, 5 Beer). Additional aroma 58→63, palate/texture 68→73, finish 58→60. Wine stage counts 10 / 8 aroma / 10 palate / 5 finish, explicit body aliases 38→39 and full body 27→28; medium unchanged25. All 68 prior reference objects byte-identical by serialized comparison; catalog copies, food and primary audit unchanged. No venue vintage, strength or stock inference. 211 extended known additive legacy set to six waves (43→73); modern 48/53/58/63/68 snapshots retain exact revealed card and old queued IDs, append only new eligible cards once. All 73 cards in 10/10/10/10/10/10/10/3 batches. Existing Deviled Eggs finish comparison now has one reviewed candidate (Veuve Rosé), not zero; measured source intersection, corrected old count fixture, three comparison tests green. 31 targeted tests initially 30/31 only stale dish intersection; final corrected three green. Preliminary full NY 592/593 found obsolete total additional corpus count (68→73); corrected exact assertion, both independent-search tests green. CI for preliminary tree failed, do not merge before corrected full NY/UTC/CI. Exact citations and scope in RESEARCH_AUDIT.md. Full final validation and publish pending.

PR72 rounds 208–209 LIVE: main b124fbcd5e3388b591bdd60f04140561f2fb5725 exact tree 1a33a10b1c01e397fb0390abb136755bc78d32dc runtime d42271275a5f2790da0e70bd. Full exact remote recovery NY/UTC 590/590 each, CI51760299481 Node22/24, Pages51765008230 build/report/deploy all success; 17 public assets byte-identical. Actual desktop fixed 320×568/200%: Wine + crushed herbs + primary Aroma one profile, Study aroma (1), Kim Crawford revealed citrus/tropical fruit/crushed herbs only, 32px answer text with 49.6px line height; exact source and scope, profile opens Aroma first, Back restores identical answer, Pause/outer fixture reload/filter restore resumes exact revealed answer. Ordinary search Kim Crawford→Study selection→Reference palate passion fruit/melon/grapefruit. No layout issues; six native 17px checkboxes have measured associated label targets at least 44px high. No physical iPhone/VoiceOver/touch, installed-disconnect or venue bottle claim. User notified.

## Deployed rounds 208–209 · focused primary-stage recall without losing legacy rounds

Observed primary practice always used palate even after the user chose primary Aroma, Body or Finish. 208 now prompts and reveals exact affirmative recorded chosen stage, preserves existing High/Medium and source-retrieved eligibility restrictions, labels recipe-based notes Expected, and shows matching full primary tasting section on profile inspection with return to revealed answer. General and explicit palate retain original palate answers and legacy IDs-only key. New non-palate stage key is different even when pool has same IDs; switching stage never resumes a different answer; returning to prior untouched scope restores revealed card. 209 fingerprints exact stage rows and dated source identifiers to reject changed evidence without storing answer text or queries; a changed synthetic aroma for identical ID cannot silently resume old card. Default existing stored checkpoints remain readable. Five targeted tests pass including wine aroma, unchanged legacy unscoped palate, exact wrong-stage refusal, changed source guard and cocktail finish expectation (conditional wording). 13 integrated additional/primary reference and stage tests pass. Full final NY/UTC and deployment pending, no base catalog, sources, storage schema, profile/food or pairing changes.

PR71 rounds 204–207 LIVE: main d69ce1bb1132f2705513d39b5b4889e11458ccdb tree 3303db221d5db09659ff17be865e4b6f7054702c runtime 027995fdc8cdfc702bf6c162. NY and UTC 585/585 each; CI51759119220 Node22/24, Pages51759912381 build/deploy/report success, 17 public assets exact. Actual desktop after SW close/reopen 320×568/200%: Beer checkbox predicts5, raspberry query predicts1 then actual1, search aria label Search additional tasting references; explicit primary Finish reverts input label Search recorded tasting notes. Stella full profile DOM order Finish, Body, Palate, Aroma, clear priority label and no measured layout or short-target issues. 68 independent refs, 360 stored/359 distinct,56 listed/59 stored dishes,774 pairings,25 original sheets/237 lines,44 hashes. No native iPhone/VoiceOver/touch/installed disconnect or venue bottle confirmation.

## Deployed 207 · primary palate-first and exact stage ordering

Full primary profile previously led with aroma even after expressly selecting Finish or Body. Default now leads with documented palate; explicit positive primary Aroma/Palate/Body/Finish selection leads with matching recorded group immediately after existing evidence scope, all other original fields retained. Existing two-column body/finish prose layout remains and becomes single column at narrow. Body/finish priority spacing 12px top/17px bottom. Additional corpus keeps its own separate note priority, while primary default palate-first remains. No new control, no inference from missing/negative data, no changed catalog/source text. Existing profile jump and focus/return preserved. Four workflow tests, two existing Discover tests,29 layout tests pass; browser verification after deploy.

## Deployed rounds 204–206 · discover independent reviews without guessing scope

204: Refine's existing additional references checkbox predicts exact result count before switching, using same catalog pass and retaining query, family/category, dish, selected private group, menu, flavor, strength and confidence (only previous search corpus and its stage/field are replaced by the explicit action). No new control, no change to ordinary search/filters. One-off synthetic comparison across 432 states (six families, six queries, four corpora, three selection scopes) verified identical ordinary result IDs and all original navigation facets and exact prospective counts. Seven median batches 61ms baseline vs58ms candidate on same workload; not an actual-device performance or improvement claim. Additional reference count labeled when unchecked, suppressed while a dish is pending and after user edits query until new search settles. 205: search input exposes independent corpus and selected review stage in visible placeholder and accessible name, while primary/ingredient/training modes stay unchanged. 206: typing immediately removes stale predictive count during 90ms debounce; new count rendered only for settled query. Beer + raspberry predicts 1, tapping produces exact 1 with query/family intact; first five beer sources and existing groups untouched. Four direct tests pass, 67 integrated catalog/source tests passed before final targeted stale-count guard, saved group check green. No real-device claims. Full final validation and deployment pending.

PR70 rounds 199–203 LIVE: main e9facdca42bbe6c057d8d5efbf9b14616f47855e tree cafce1bd211ac086d46c3e87a67d83eb05a4b366 runtime f9add72b6bedd098c31b4fd5. Final NY and UTC 576/576 each, CI51757968500 Node22/24, Pages51758717743 build/deploy/report success; all 17 public assets exact. Initial 200 full 570/572 was two stale aggregate expectations; corrected to measured final 68 and27, final full each passes. Actual desktop after SW close/reopen at 320×568: Wine review count5, aroma3/texture5/finish3; Kim Crawford 2024 vintage separate tasting Sept11 2025 and13.5% stated reference, finish prioritized, no venue confirmation. Independent profile citation 44px high at100% (previous21px), 99.19px at200%, text16→32, width190→265; zero measured overflow or short targets. Beer review count5, aroma2/texture5/finish2. 68 additional refs,21 Whiskey/37 Spirit/5 Wine/5 Beer, primary catalog/food/audit unchanged, 360 stored/359 distinct,56 listed/59 stored dishes,774 pairings,25 original sheets/237 lines,44 hashes. No actual device/touch/VoiceOver/installed disconnect or venue bottle claim.

## Deployed rounds 201–203 · five contemporary beer reviews, continuous recall, usable source links

Five exact existing beers: revised Abita Purple Haze (2025 Beer Connoisseur review, 2026 update; 4.2% reference), Voodoo Ranger Juicy Haze (VinePair Oct2024 packaged review, 7.5%), Bud Light, Corona Light and Michelob ULTRA (The Takeout May2026 single reviewer, exact packaged expressions, sample strength and date not stated). Separate sample taste/texture and actual recorded stage only; no invented finish, recipe, venue ABV, lime ingredient or ingredient inference. 63→68 additional refs (21 Whiskey,37 Spirit,5 Wine,5 Beer), aroma56→58, palate/texture63→68, finish56→58. All 63 old objects exact; old 43/48/53/58/63 study checkpoints migrate on exact prior keys and append only added IDs once. 68 unique study cards in 10/10/10/10/10/10/8; candidate finish57 others, dish intersection unchanged. Candidate200 initial full NY 570/572 revealed two stale counts (58 additional refs; 25 full body matches), both corrected to exact measured68 and27, targeted 8/8. 24 related tests pass. Actual live198 at 320×568/100% independent profile citation measured 21px height (16px text) vs study 44px; at 200% link wrapped to 91.6px. 203 reuses existing profile evidence 44px-min flexible wrapping rule for direct tasting review, comparison and original-training PDF citation class; no new controls. Layout red→green 28 tests. No physical iPhone, VoiceOver or native touch claim. Full final NY/UTC and deployment pending.

## Deployed rounds 199–200 · first independent wine reference corpus and additive recall

Five exact identities: Kim Crawford 2024 Marlborough Sauvignon Blanc (BTI tasted Sept 11 2025), standard 2023 Meiomi Pinot Noir, NV Perrier-Jouët Grand Brut, NV Veuve Clicquot Yellow Label Brut, Darioush Signature Cabernet Sauvignon 2021 (four Wine Enthusiast issue-date observations, actual sample date unknown). Exact scope labels distinguish vintage, issue/tasting date and reference ABV; no venue vintage or actual bottle inference, no unknown aroma/finish staged. Darioush substituted for uncertain Far Niente standard identity. 58→63 additional refs, five Wine (21 Whiskey,37 Spirit), aroma53→56, palate/texture58→63, finish53→56; body aliases36→38, full25→27, medium24→25. All 58 old reference objects exact. Kim finish compared with Perrier missing finish clearly; direct source scope and Wine practice verified. Legacy 43→63 exact four-wave key, modern48/53/58→63 preserve old revealed answer and append only new cards. 63 unique bounded cards in 10/10/10/10/10/10/3; dish intersection unchanged, finish candidate count52→55. 21 integrated tests pass; full final tests and publication pending.

PR69 rounds 197–198 LIVE: main 1a49addc81687366a7d70caea453ddd480690f2f tree 3db50331218699ee7a8dfb536c73d39cf47ce3e5 runtime f0cfef04eeb1109e270749eb. NY/UTC 569/569 each, CI51755966590 Node22/24 success, Pages51756807210 build/deploy/report success; all 17 public paths exact. Actual desktop 320×568/200% after service-worker close/reopen: 18 Aperitif profiles, optional six-point guide, Practice styles (6), actual revealed citation 117.56px high, 217px wide, 28px font; zero measured layout issues or short targets. Prior live190 style citation was 17px high/13px fixed. No physical iPhone/VoiceOver/touch/installed disconnect/bottle verification. 11 guides,17 mapped categories,285 profiles,46 questions. All primary data unchanged.

## Deployed rounds 197–198 · category education and accessible citations

197: six general, U.S.-scoped and point-specific aperitif/liqueur teaching cards (meal role, cordial/dry, orange liqueurs, amaretto, sloe gin, crème de). 10→11 guides; 15→17 mapped categories; 266→285 profiles; 40→46 questions. All prior 10 guide objects and 40 card objects exact, dates unchanged. New guide and its answers use Dec25 source check only. No health, ingredient/allergen, bottle strength, taste or venue-compliance inference; no catalog or pairing changes. Existing Spirit All ten-question checkpoint renews against exact old scoped key, preserves revealed question, batch order, index, and revisit list, and appends only six new cards. Unrelated Gin-only checkpoint is retained without widening. Seven guide tests and ten integrated style tests passed. 198: actual live190 320×568/200% Bourbon style citation was 17px high and fixed 13px text. Style practice now uses the existing 44px minimum full-height wrapping relative .875rem source link treatment alongside (not replacing) pairing practice. Layout test red→green; 27 layout tests passed. Remote checkpoint and complete final tests pending; no real device verification. New runtime f0cfef04eeb1109e270749eb; 44 release hashes, primary catalog unchanged.

PR68 rounds 191–196 LIVE: main ffa5b3d10bc8a221e0fc68e8527c381b5a93c33a, tree 3696d3bd7bd96beb0d115152b25c166b8e3a2b4b, runtime e98a2f87f19d015b27dcf384. Local final NY and UTC each 564/564, CI51754034195 Node22/24 passed, Pages51755268340 build/report/deploy succeeded, all 16 exact public paths match. Both catalog copies, food and primary audit unchanged; 360 stored/359 distinct,56 listed/59 stored dishes,774 pairings,58 additional references (21 Whiskey; aroma53, palate/texture58, finish53),25 original sheets/237 exact lines,44 hashes. Ten new scope-specific reviews and additive recall preserve earlier evidence and queued answers; stage-specific comparison offers exact recorded-field candidates and optional intersection with dish scope. Initial full validation found two stale expectations for newly added Tobalá smoke and Don Julio identity; corrected exact expectations, all targeted and full final checks passed. A concurrently run NY test process had two terminated test files; sequential rerun passed all 564. Actual post-deploy browser navigation timed out, so no new actual device or UI verification claimed; exact deployed asset bytes verified. No physical iPhone/VoiceOver/native touch/installed disconnection or venue bottle claims.

## Deployed 196 · compare actual recorded review stages
In additional tasting mode, optionally narrow comparison candidates to actual recorded stage, including intersection with dish choices. Existing comparisons, main library filters and profile return context preserved.


## Deployed 195 · keep paused practice through the new panel additions
Compatible older rounds preserve previous answers, queued cards and selection while appending newly documented references, with strict signature guard.


## Deployed 194 · five further independent tequila/mezcal/gin references
Two exact 2025 competition samples and three standard-gin 2026 blind panel observations, stage-limited with report dates and no unverified proof/current venue bottle inference.


## Deployed cycles 191–193 · more precise independent tasting notes
Five scoped exact whiskey, tequila and chilled vodka observations; no unstated sample proof or formulation inference. Older compatible paused review rounds preserve prior work through both additive batches. Stage-selected comparison states when a reviewed sample lacks the requested stage while preserving its real notes. Full final New York 558/558 passes; initial full run exposed only obsolete 48-reference aggregate count, corrected to verified 53 and targeted green. UTC and CI pending combined batch. Next exact sources for Don Julio 1942, Tobalá and three gin panel entries documented in BACKLOG.md.


PR67 rounds 185–190 LIVE: main 62d41c54fc5298879ccd6f015a144209b4751fb6 exact tree b4b5c431462f3d9fad47b6db42e654e9eea414ff, runtime 761694e89e0bed6a166360ef. Full immutable186 548/548; combined New York and UTC 554/554, CI51750325777 Node22/24 success, Pages51750675217 build/deploy/report success; 16 exact public assets. 360 stored/359 distinct profiles,56 listed/59 stored dishes,774 active pairings,48 additional references (20 Whiskey),25 original sheets/237 exact source lines,44 release hashes. Seven newly covered brunch mains each 3–4 individually scoped suggestions, 25 total (all 749 old exact), and 4 old brunch records rechecked with item histories; no other prior beverage/food facts changed. Actual 320×568/200% CSS viewport: service dropdown Any56,Brunch11,Lunch45,Dinner45,Dessert5, client/scroll189/189, height64 width191px. Brunch Benedicts3; Dinner+Benedicts0 with Clear dish search45 and Show all services3 buttons each 97.2px height; clear service restores 3 while retaining words and active dish unchanged. Crawfish Benedict3, selected menu details include one side choice; practice evidence expanded links 78.4px high, 217px wide, 28px font, three distinct dish-specific labels, no measured issues/short targets, no heat-relief claim. Inspect profile / Back restored revealed answer and exact focus. Banana French Toast Sticks3 (Abita Root Beer, Acqua Panna and S.Pellegrino), Po Boys4. Original Fried Oyster Po’ Boy practice evidence links previously measured17px; now actual 78.4/117.6px high with 28px text and combined role, zero measured issues/short targets. No physical iPhone, VoiceOver, native touch, installed disconnection or actual venue bottle verification.


## Deployed cycle 190 · find named menu groups in dish lookup
Search Benedicts, Po’ Boys or Poboys to locate separate actual menu dishes, preserving exact names and other filters. No generic stemming or new dish IDs.


## Deployed cycle 189 · clarify four existing brunch items
Crab Benedict shares the menu-listed side choices; clarify actual published steak-and-eggs and andouille-gravy descriptions; keep watermelon side components unknown. Preserve earlier history.


## Deployed cycle 188 · recover empty dish lookup
Counted actions clear only dish search words, service or matching-drink switch when useful; reset lookup only if one change cannot recover an option. Active drink filters and selected dish stay intact.


## Deployed cycle 187 · filter dishes by recorded service
Choose Brunch, Lunch, Dinner or Dessert in dish lookup with live counts; combine with recorded words and matching-drink scope without replacing active dish until selection.


## Deployed cycle 186 · seven brunch dishes
Fill seven previously omitted brunch menu dishes with 25 separately sourced editorial beverage suggestions, including alcohol-free choices, explicit Benedict side choice, sweet/spicy caveats and distinct brunch burger. No prior pairings changed or venue compatibility implied.


## Deployed cycle 185 · easier-to-read and tap pairing practice evidence
Full-width reachable citation links and scalable source text inside study; unchanged profile evidence, roles, local state and study flow. Full New York candidate check 545/545, git diff check and all 44 release asset hashes clean; same catalog copies. UTC/full CI and published measurement pending combined release. Brunch expansion preflight in BACKLOG.md confirms seven omitted dishes and research boundaries.


PR66 rounds 179–184 LIVE: main e1e7eacb565ece7b4d60c13e61f55ec81ff3362c exact tree 88d6928a2e1193af6b0497fce7ca3b4fe90165e9 runtime b95e0b60e250840ddfce10e6; full New York and UTC 544/544, CI51746551422 Node22/24 success, Pages51746892980 build/deploy/report success, 16 exact public paths. 360 stored/359 distinct,49 listed/52 stored dishes,749 active pairing suggestions,48 independent tasting references (20 Whiskey),25 original sheets/237 lines,44 verified hashes. Catalog copies byte-identical; 718 prior relationships preserved. Three stale aggregate integration fixtures verified against 31 new links (Maker’s Mark comparison additional prime-rib option, filtered dish count16→19, recovered dropdown43→50), all three green; aborted preliminary mixed candidate runs were not counted. Actual 320×568 CSS viewport with 200% root text: Fried Oyster Poboy lookup1 dish/4 choices (2 wines,1 beer,1 water), Lunch/Dinner, Study pairings4; results zero layout issues/short targets. Hanger Steak5 choices/Water1; selected S.Pellegrino evidence exactly 2 links, combined reference/guidance roles, dish-specific accessible labels, zero issues/short targets. Additional references48; Rooibos finish1 Glenlivet12; direct note finish first then texture/aroma; Back preserved query/selection, zero layout issues/short targets. **Follow-up found:** active pairing practice expanded editorial evidence has 17px-high inline links (3 visible in one tested card), although the profile evidence target is fine. No layout overflow; address practice scope and remeasure. No physical iPhone, VoiceOver, native touch, installed disconnection or restaurant bottle verification.


## Deployed cycle 184 · concise editorial evidence
A shared source appears once with all its evidence roles and dish-specific accessible label, whether in profile or practice.


## Deployed cycle 183 · seven additional main dishes and tailored pairing suggestions
New separate profiles for Hanger Steak, Cajun Tomahawk, four Po’ Boys, and fried chicken sandwich. 31 source-qualified drink suggestions including wine, beer, nonalcoholic options and whiskey for beef dishes, retaining prior relationships, exact venue-listed preparation choices and evidence.


## Deployed cycle 182 · lunch and dessert service coverage
17 existing records now reflect the currently retrieved lunch/dinner listing rather than Dinner-only, including four existing desserts. No change to original drink pairings or menu preparation facts.


## Deployed cycle 181 · retain a compatible paused additional-reference round when sources are added
A compatible existing practice round can recover its current card and queued reviews after genuinely additive reference releases, with new cards appended exactly once. Unrelated filters, changed reference notes and corrupted keys do not migrate. Existing same-tab checkpoint stores only public IDs, positions and compact scope signature.


## Deployed cycle 180 · show the chosen review stage first in a profile
Opening a tasting-stage match puts that stage first in the full source note, with all other notes and source details still visible; ordinary profile order does not change.


## Deployed cycle 179 · agave and amaro sample observations
Exact dated independent notes for Del Maguey Chichicapa and explicitly Clásico-only Vida, Casamigos Reposado/Añejo, Fernet-Branca. Distinct sample texture and finish, with source dates and strength separated from existing profile facts. No primary catalog edit.


PR65 rounds 173–178 LIVE: main 3c1b568ccb97918d6601304dd38a8fb3de7b3209 exact tree 71160ad43d15fbd439cff5ef6cc3b7ac7aec8f3d runtime 0034b38ff9419ca5a9374fe1; full 533/533 local, explicit America/New_York and UTC both 533/533, CI51742607330 Node22/24 and Pages51742862889 build/deploy/report success; 15 exact public paths. Actual 320×568 desktop CSS viewport at 200% root text: 43 additional reviews, cinnamon 11 split aroma4 / palate-texture1 / finish6; finish cards all exact Finish field. Native select label width247px, select client/scroll245/245 and height64px, zero measured issues/short targets. Full body21 in additional palate/texture; ginseng + Whiskey + Spice aroma0→all-review1 preserves query/flavor, finish recall shows only finish and corresponding source. Inspect full note focused and all three stages; close restored revealed study and Inspect control. Rooibos finish gives Glenlivet12, comparison Glenlivet18 separate 40/43% samples, both Finish first then texture/aroma, exact two links; close restores one result, query and scope. Zero layout/short-target issues in measured search, texture, practice and comparison. 648 legacy search/filter/ranks,359 related ranks/reasons,9 flavor facets unchanged. 360 stored/359 distinct,42 dishes,718 pairings,25 sheets/237 lines,44 hashes, both catalogs/food/audit byte-identical. No physical iPhone, VoiceOver, native touch, installed disconnection or venue bottle verification.

## Deployed cycle 178 · five standard whiskey reference samples
Add dated seven-year Jim Beam Black, Jameson Black Barrel, Yellow Spot 12 and two distinct Glenlivet age-statement samples from independent reviews. Stronger body/finish lookup, exact expression and age, separate reference strength and date. All remain available through current stage-aware search, compare and practice.


## Deployed cycle 177 · compare the review stage you selected
Comparing while an additional tasting stage is selected puts that stage first on both review references, while keeping all other notes, dates and links visible.


## Deployed cycle 176 · practice only the review stage selected
Choose a specific additional tasting stage and start existing review practice to recall that stage. Full source and inspection remain available, and a paused stage-specific round is never confused with an all-stage round.


## Deployed cycle 175 · widen a review-stage search without losing context
If a selected independent tasting stage has no matches but the whole review does, one counted button returns to all stages of additional reviews with the original words and filters intact.


## Deployed cycle 174 · search independent references by stage
Use the existing Tasting selector to choose additional aroma, palate/texture or finish, alongside all additional reviews. Match counts and source excerpts use exact recorded stages, and opening a result returns to the same query and scope.


## Deployed cycle 173 · additional whiskey body and finish
Five documented reviewer samples are searchable, comparable and available to study, keeping exact expression and batch scope separate from existing producer profiles and venue strength. Adds Sagamore Small Batch and Double Oak, Rabbit Hole Cavehill, Widow Jane Decadence and Lucky Thirteen.


PR64 rounds 167–172 LIVE: main 53d5a2a8359a4496a2a1c650d10c77c1719295f9 exact tree 0042671c7a5d9859d80452837f2e42a25efc1a70 runtime 514e0bace5323910ead80540; 524/524 local tests, CI 51739616032 Node22/24 and Pages 51739853142 build/deploy/report success, 15 public paths exact. Actual 320×568 desktop CSS viewport at 200% root text: Refine Whiskey 172→10 extra references with blank query, Study additional references (10); full body eight matches with exact PiggyBack full weight excerpt; ginseng + Spice one match with primary-flavor scope notice. Discover opened PiggyBack independent note focused at y133.56; comparison with standard 10-year displayed distinct 48.28% / 50% sample scope; close restored ginseng and Discover focus. Zero measured overflow/effective short targets in Refine and comparison. No physical iPhone, VoiceOver, touch or installed offline-disconnect test. All 44 release hashes, 648 legacy combinations, 359 related ranks/reasons and nine flavor facets unchanged as applicable; both catalogs, food and base audit unchanged.

## Deployed cycle 172 · body, bodied and weight word matching
The additional review search now recognizes these direct linguistic equivalents only where an affirmative texture note explicitly uses one. Shows the actual recorded line, not rewritten claims; primary flavor and tasting corpus unchanged.

## Deployed cycle 171 · browse exact additional notes from Refine
One source-scope toggle in existing advanced filters makes all 33 references (or current matching subset) discoverable directly without typing. Same study, search and compare workflows; existing primary/training corpus controls remain consistent.

## Deployed cycle 170 · distinguish primary flavor filters from independent reviews
When both are active, one concise existing notice and source-stage marker clarify which corpus supplied the match. No new claim, no altered flavor counts.

## Deployed cycle 169 · Discover respects explicit search corpus
Browse a random match in tasting, additional reference, or ingredients mode and land directly at the relevant existing profile section. Normal discovery, exact search selection and Back preserved.

## Deployed cycle 168 · exact rye and bourbon reference expansion
Additional sample texture and finish coverage for Belle Meade Classic, Rittenhouse and three standard WhistlePig expressions. Source and sample proof separate from primary and actual venue, with no private barrel inference.


## Deployed cycle 167 · whiskey texture evidence
Five exact dated whiskey references join the existing independent tasting lookup, comparison and practice. Three standard Evan Williams expressions, Bernheim Original and Pikesville. Original notes and strengths remain separate and unchanged.


PR63 round166 LIVE: main f986e0a19be6e4904bae8ba651b368335c256df4 exact tree 48c26e3d056aa63638419131337469e2061c6857 runtime 244e72a29962bb859b017682; 512/512 tests, CI 51736328289 Node22/24 and Pages 51736587494 build/deploy/report success, 15 public paths exact. Actual same 320×568/200% Appleton revealed practice now library-stage scroll/client 271/271 (was434/271), result-bar247/247 (was422/247), label247/247 (was422), select245/245 (was420) and 64px height, answer visible, zero measured overflows or effective short targets. Native phone/VoiceOver/touch unverified.

## Deployed cycle 166 · enlarged-text selection shrink

PR62 rounds 161–165 deployed main 241448530846b542103086365508f91ba5d6c36a, exact tree 5f36ec4d258360f12406a75476841817611b99b2, runtime 47bd60c69b03e1a82e16223b; 511/511 local, CI 51735311172 Node22/24 success, Pages 51735510337 build/deploy/report success, 15 public paths match exact bytes. All 359 related rankings/reasons, nine flavor facets, both catalog JSONs unchanged.

Actual release165, 320×568 desktop CSS viewport at 200% root text: chicory ginger nuts primary 0→1 additional Appleton, exact Jan 19 2024 43% sample finish excerpt, profile note focus top133. Appleton/Santa Teresa comparison 2 references, section y3876→133 and reciprocal focus return; zero measured issues in comparison. Practice single Appleton answer, Inspect tasting reference focus top183 and exact return to revealed card, Pause offers resume 1/1. Enlarged-text study result-bar overflow observed: result bar 247px client, 422px scroll; tasting label 422px and native select 420px client, library stage 271px client vs434px scroll. Study panel itself fit 245px. Root cause auto minimum intrinsic option width and non-shrinking flex label, not the answer. Cycle166 bounds label and select, retains 44px height and measures label explicitly.

Targeted layout test red→green (25/25 layout checks); full 512/512 passed and deployed. No native phone, VoiceOver or touch claims.


## Deployed cycle 165 · study additional tasting references
When Additional references is selected, existing Study selection becomes a separate source-scoped recall mode, not primary notes. Exact sourced review impressions reveal separately; inspect the original note and return to the same card; independent same-tab checkpoints, optional review and unique bounded batches.

## Deployed cycle 164 · recover matching tasting sources
If a search returns zero profiles in primary or additional notes but the other corpus has exact matches, one counted action switches only that search field. No automatic broadening, no additional dashboard.

## Deployed cycle 163 · additional tasting reference search
One explicit choice under existing tasting lookup finds source-scoped review words without combining primary and independent notes or changing legacy flavor counts. Results link directly to the existing note; other filter choices, exact field excerpts and Back maintained.

## Deployed cycle 162 · direct comparison tasting navigation
Compare has a single counted shortcut to its existing additional tasting evidence, with an exact return to the same control. Only present when at least one reference exists.

## Deployed cycle 161 · exact additional tasting observations
Five independent exact sample references: Appleton Rare Casks 12, St. George Terroir, Teremana Blanco and Reposado, Espolòn Blanco. Source and date scope separate from venue profile; 23 additional references, no primary changes.


PR61 rounds 158–160 merged main 4cb12ecbbecacd1c8cc650a10b4dee220df7fd91, exact tree d6bdb1094b011704996e20d11098856fa92fb27f, runtime 416a119b9a2893a349960e17; 500/500 full tests, CI 51732236976 Node22/24, Pages 51732457820 all success; 15 live assets exact. PR60 rounds153–157 also deployed, 495/495.

Live PR61 verification: 320×568 desktop CSS viewport at 200% root text. All nine global options showed expected counts (71 Sweet notes, 22 Dry impressions); Ribeye scope 32 profiles, 7 sweet and 3 dry exact matches, unchanged prospective option counts through selection. All dry matches cited exact finish wording; sweet cited palate/finish. One selection-level notice with aria-describedby, hidden after clearing (return to 32). Measured zero layout issues and zero effective short targets. No physical phone, touch, VoiceOver or measured sugar claim.


## Deployed cycle 160 · reduce repetitive sensory caveats

Sweet/dry filters display one clear selection-level explanation that sensory impressions are not sugar content or measured sweetness, associated with the selector. Individual cards retain precise stage and evidence rather than repeating the same qualification throughout the list. Full 500/500 passed; deployed and verified.

## Deployed cycle 159 · counted flavor choices

Every flavor option now shows its predicted profile count given the current other filters, including active dish, saved scope and search corpus. The selected flavor itself is ignored only for prospective flavor counts; other facet, search and product counts remain unchanged. Native select values and focus retained. Full 499/499 passed; deployed and verified.

## Deployed cycle 158 · sweet and dry impression lookup

Two optional flavor/texture filters show explicit documented sensory Sweet notes (71 profiles) and Dry impressions (22). They never establish actual sugar content, ingredients or measured dryness; unresolved/absence/measurement caveats and dry ingredient or shaking terms do not create matches. Source stage excerpts and conditional/recipe expectation scope retained. Existing seven counts and all 359 related rankings/reasons unchanged. Targeted green; full 497/497 passed, deployed and verified.

## Candidate cycle 157 · service reference shortcut

The existing palate-first Service brief now links directly to its exact dated additional independent tasting where one exists; the note links back to the same button. Actual Campari note originally 2602px below Service brief at 320×568/200% with no shortcut. No new note system, no replacement of the primary palate, no reference shortcut where unavailable. Targeted green; full 495/495 passed; publication pending.

## Candidate cycle 156 · comparison-only dish candidate scope

Candidate discovery follows an explicit comparison dish as well as the library default. Previously a comparison-only dish without a library dish had no candidate scope; now the button appears for exact suggestions, preserves an already enabled scope across explicit dish changes and returns to library/default on clear. Selection, query, second drink, existing evidence and stored data unchanged. Targeted green; full 494/494 passed; publication pending.

## Candidate cycle 155 · dated gin reference samples

Five exact BTI sample observations on Beefeater London Dry, Aviation American, Sipsmith London Dry, Empress 1908 Indigo and standard Monkey 47 add body/finish context without modifying the primary catalog or venue proof, and preserve older source-check dates. Existing Comparison sees both exact dated samples. Two targets green; full 493/493 passed; publication pending.

## Candidate cycle 154 · compare within selected dish

When there is a selected, available library dish with recorded drink suggestions, optional Dish matches restricts the comparison search to other exact existing associated drinks. Counted and paginated, plain identity search within the scope, explicit return to all drinks, no alteration of selected dish, active second drink, or main catalog filters. Current exact scope restored on profile Back; late food recovery updates control without discarding comparison, and partial IME input is not committed. Full 491/491 passed, publication pending.

## Candidate cycle 153 · pairing comparison jump

Direct “Jump to [dish] pairing” and reciprocal return to comparison top avoid traversing thousands of enlarged-text pixels. Labels follow the comparison-only dish choice, showing recorded names when food metadata is unavailable; no buttons for absent evidence. Primary palate/strength rows remain in original order; no new state. Full 488/488 passed; publication pending.

## Cycles 151–152 (deployed) · earlier vocabulary feedback actions

Existing Next/Finish and Review again later controls now sit immediately after the revealed definition and scope, before the long optional source example list. No duplicate controls, fixed toolbar, or new state. On the prior release the expanded Strain answer at 200% was 6503px tall and Next was 5156px beyond current viewport top. Targeted regression passed; full 485/485 passed; PR #59 main `44679163`, CI51728783947 Node22/24, Pages51728999129 success; 15 exact live paths. Actual new worker: Don Fulano Reposado and Blanco independent date/scope shown separately in comparison; expanded Strain 12 examples with one Next above them (y=-430 vs prior +5156), no measured overflow/short targets. Initial full attempt hit the Node test-worker 2GB heap limit during the large app-service file, not an assertion failure. Moved 10 intact source-practice tests into a separate test file (all 10 pass independently); full rerun 485/485 passed; no tests removed or weakened.


## Candidate cycle 151 · agave sensory references

Five exact-expression Beverage Testing Institute samples add scoped reference-sample texture and finish to existing Casamigos Blanco/Mezcal Joven and Don Fulano Blanco/Reposado/Añejo profiles. All date/sample scopes separate from primary catalog and actual venue strength; links also appear in Compare. Two targeted tests green; full 484/484 passed; publication pending.

## Cycles 146–150 (deployed) · practice example readability

Actual 320px/200% Chrome revealed examples used a 50px first column, producing an approximately 1,014px-tall two-line recipe example. Use full-width stacked recipe headings and source lines/actions without shrinking text, with 44px minimum buttons. Added content-free practice example geometry to the existing browser fixture. Targeted tests passed; full 482/482 passed, PR #58 merged main `2a16a55c`, CI51727364603 Node22/24 and Pages51727553916 passed, 15 live paths exact. Actual 320×568 group263→161px normal, 1014→520px at200% with all children217px, no measured overrun/short targets. Technique ice, Yuzu note, Big Lebowski Borghetti and expanded fourth Strain example source/return verified live.

## Candidate cycle 149 · show all recorded examples

Revealed vocabulary cards retain their concise three-recipe preview; six technique terms now optionally expose the remaining exact source examples (19 additional associations). Source inspection works from the expanded list and returns there, while collapse/advance and older checkpoints retain their existing semantics. Only an optional true flag is stored with the existing bounded checkpoint. Full 480/480 passed; publication pending.

## Candidate cycles 147–148 · product and ingredient practice inspection

Named product and general ingredient term practice examples now open their exact existing in-profile note, with the same revealed card, original recorded menu/training references, selection scope and Recent preserved. This also works for supplemental-only searches that return zero normal catalog profiles; nested product-reference inspection returns to the matching recipe example. Existing technique source line actions and independent modes remain intact. Three targeted DOM tests passed; full 479/479 passed; publication pending.

## Candidate cycle 146 · technique practice source inspection

Revealed technique examples link directly into the original recipe, opening and focusing the exact recorded field/line rather than requiring pause and manual search. The return restores the exact revealed card/source button and unchanged checkpoint; invalid/stale source requests are rejected, and a lost Saved selection returns to results. Existing 237 original lines, term selection signature, other practice modes and catalog copies unchanged. Full 476/476 passed, 44 release hashes and both identical beverage catalogs verified. Publication pending.

## Cycles 143–145 (deployed)

Sourced original vocabulary for four techniques: strain, stir, muddle, build in glass. Eighteen additional exact term/line associations, all original 7 technique terms and 26 associations retained. NOT Strained remains a negative direction and Full Build is not inferred to mean built in glass. Practice expands from12 to16 cards in 10+6 batches. The technique evidence itself now links back to the exact original build, ice or presentation line, without profile/route changes. First full test exposed field-selector collision; evidence links now use a distinct data attribute, preserving original fields and existing tests. For exact eligible legacy term checkpoints only, migrate the additive expansion without losing card position, reveal, previous review or remaining queue; append only new eligible cards, mark revision so unrelated/current selections never migrate. Targeted tests and full 473/473 passed; 44 release hashes verified, PR #57, main `9d8fc3c3`, CI51724379929 Node22/24 and Pages51724554567 success; 15 live paths exact. Actual after worker update: both exact Dirty Dump source field links focus separate correct source lines; 320×568/200% zero measured layout or target issues. Pimp Chalice strain definition and 16-card cocktail vocabulary selection verified live.


## Deployed cycles 140–142

Five separately attributed exact spirit reviews: Campari, Amaro di ANGOSTURA, Luxardo Maraschino, Stoli Vanil and Santa Teresa 1796. Date and market sample scope preserved. Comparisons now surface additional independent tasting references when applicable, keeping regular evidence/strength rows unchanged; other side explicitly marked when no supplemental note exists. Full alternate Santa Teresa standard product name now resolves without mapping a different finish. 470/470, Node22/24 CI and [PR #56](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/56) Pages success, 15 exact paths; actual Santa Teresa lookup and independently scoped Campari/Amaro comparison verified at narrow 200%.


## Deployed cycles 138–139

- Combine the sole case-only whiskey category duplication into one eight-profile navigational facet. Both historical URL spellings resolve to the canonical category; raw category preserved, no expression reclassified.
- Measured navigation labels and category layout honor root enlargement, with two-column maximum and capacity-aware stacking; retain ordinary font metrics and existing controls. Targeted tests passed; full 466/466, Node22/24 CI and [PR #55](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/55) Pages verified, 15 exact live paths; actual 8-profile union and 200% text/one-column category layout confirmed.


## Deployed cycle 137

Three independently documented alternate name queries now rank the exact canonical profile first: Cuarenta Y Tres and Cuarenta Y Tres liqueur → Licor 43 Original; Saint Germain → St-Germain Elderflower Liqueur. Source-specific result excerpt, no original-training or generic brand inference. Targeted red→green and previous alias regressions pass; full local 462/462, Node22/24 CI and [PR #54](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/54) Pages succeeded with 14 exact live paths. Browser after worker reopening verifies Cuarenta Y Tres and Saint Germain canonical first.


## Deployed cycle 136

Three existing spirit profiles now show additional independent tasting details within their existing Tasting section: historic Licor 43 sample (2012), St-Germain sample (2023), and Amaro Nonino review updated March 2026 without a specified sample date. Source-linked, dated and scoped; independent observations remain separate from the producer-based main catalog, search filters and study content. Two targeted red-to-green tests, full local suite 461/461 and final 462/462. All three notes and source links verified in live browser; Licor 43 and Nonino at 320×568/200% zero measured overflow/effective short targets.


## Deployed cycles 132–135

- Catalog title, preview, context, source excerpts and strength/type labels now honor root text enlargement. The footer stacks only when relative text capacity is small; compact mode shows its existing preview without a line clamp there. Normal sizes preserved; actual 320/200 Chrome text doubles and footer stacks, no measured overflow. Compact mode retains its normal preview clamp but enlarged preview becomes fully visible with no measured overflow.
- Move 17 verified canonical original-training ingredient references from the repeated list to their exact original line; source wording, distinct recipe and reference ID, reverse link and return-focus identity preserved.
- Provide direct exact-note access from 21 more original ingredient lines; retain the existing original presentation link, grouped note access and general terminology. 22 original-source notes link back to their exact training field/line; no false link on menu-only references. Targeted red→green and existing normal/return checks passed; full recheck 459/459, Node22/24 CI and [PR #53](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/53) Pages success, 13 exact paths. Actual narrow Chrome confirms exact canonical return and original product-note reciprocal focus at 200%; exhaustive synthetic DOM check preserves 237 lines across 25 sheets.


## Deployed cycles 129–131

Nineteen exact, evidence-backed spelling aliases now locate 18 existing canonical records, including Gray Whale Gin, Licor 43, Fortunate Son and the four menu Silver tequila names. Exact result cards explain original training, menu, producer or historical catalog spelling. Existing Pimp Chalice and original Frozen Bourbon Milk Punch ingredient lines remain untouched and separately searchable; no fuzzy guess at ambiguous Epsolon or alternate strength. Broad and comparison search now share the guarded aliases; all current IDs, sensory evidence and source references unchanged. Targeted red→green and full local check 455/455, Node22/24 CI and [PR #52](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/52) merged; Pages succeeded, 13 exact live paths. Actual browser confirmed the three exact example lookups after worker update/reopen.


## Deployed cycle 128

Actual large-text QA showed source/filter buttons, labels and native selections retained small fixed pixel fonts even while the search field doubled. Convert measured controls to equivalent relative sizes and permit stage header wrapping, preserving default sizing and native controls. Verify actual 200% as CSS simulation, not device-wide accessibility claim. 450/450 full local checks, 44 hashes, identical catalog copies; Node22/24 CI and Pages success; 13 exact live paths. Actual 320×568 after worker update/reopen confirms measured control text doubles with root size, zero measured horizontal overflow. Raw card title geometry noted in METRICS. [PR #51](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/51).

## Deployed cycle 127

Gray Whale Gin's canonical profile now includes a sourced producer-product note with citrus/mint, pine, almond texture, kombu and a dry finish, plus the exact listed six botanicals. Existing independent tasting, strength, Pimp Chalice historical link, pairing and catalog entries remain unchanged. Reuses the canonical Brancamenta producer disclosure rather than creating another product or dashboard. Distinguishes source and venue label/allergen scope. Two red→green targeted regressions and existing Brancamenta tests passed; 449/449 local and Node22/24 CI; [PR #50](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/50) Pages success and 13 exact live paths. Actual browser verified producer note alongside existing independent tasting and source disclosure.

## Deployed cycles 124–126

- Deployed diagnostic fixture v4, PR48, 444/444 and Node22/24 CI/Pages, 13 live paths exact. Actual focus trace showed opening animation's computed visibility stayed hidden through first animation frame even when open and non-inert; source later blurred to BODY. Opening now animates opacity without a visibility transition; exit visibility transition retained. Actual retest required before marking solved.
- Actual root-font scale doubled from 16px to32px, but tasting and original training-list text stayed16px and 390px-width title stayed36px. Equivalent rem font sizes on critical reading/body/title/strength/facts/recipe/pairing text preserve default scale while honoring enlarged root; wrapping safeguards.
- Actual 200% comparison uses 28px body text in 117.5px columns at 320px. Container capacity now stacks comparisons at ≤14rem and reveals the existing per-column drink labels; default layout and sources retained, older engines retain previous wrapped grid. Three red-to-green checks; 447/447 full local suite, 44 hashes, unchanged catalogs. [PR #49](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/49) Node22/24 CI and Pages verified; 13 live paths exact. Actual visible modal and retained intended focus on ordinary and exact product-note openings, both exact return controls restored. Root 16→32 now doubles tasting/training text, 390 title36→72, single-column enlarged comparison with visible drink labels; default two columns remain. No measured overflow/undersized targets in sampled 200% desktop fixture.

## Candidate cycle 123 · diagnostic fixture

Actual direct-page Chrome reproduced BODY focus on exact product-note opening **and ordinary profile opening**, so the issue is not limited to the narrow iframe or the new ingredient field. Added opt-in, bounded focus trace to the existing public QA fixture: fixed element kinds, focus/click/window events and computed modal visibility/inert state, no typed text, IDs, entry content, storage or network telemetry. Capture stops and clears timers/listeners on navigation or explicit Stop. Added test-only root-scale simulation (100/125/150/200%) with measured computed text sizes and existing responsive layout/target metrics. No app runtime change. 444/444 complete local check, 44 hashes unchanged; CI/Pages and diagnostic measurement pending.

## Deployed cycle 122

- Reproduced explicit product-note opening in desktop Chrome: visible and scrolled exact Fortunate Son note, but focus remained on BODY twice. Direct in-profile source-note action focused the intended article.
- Recover deferred opening focus with one animation-frame retry, then one bounded delayed retry only while BODY still holds focus and the exact profile/target remains current, connected and open. Never replace the reader's focus on another control or a closed profile. Synthetic tests simulate first and twice-deferred focus, deliberate other focus and close-before-retry.
- Keep current README and recovery checkpoint concise and retain exact historical originals under separate names at the root; no old record discarded. 442/442 local and Node22/24 CI; [PR #47](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/47) Pages success and 13 exact live paths. Actual focus remeasurement after worker update/reopen still showed BODY with the intended note visible and scrolled; observed issue remains open. No physical-device verification.

## Candidate cycles 119–121

- Palate, aroma, body, finish and qualified strength now precede lengthy recipe comparisons in the ordinary comparison flow, while the original version jump still focuses the original build.
- Added one named aromatic bitters reference in three exact cocktails. Breakfast Old Fashioned original p22 ingredients and Fortunate Son original p15 glass/garnish both print “2 Dashes Angostura Bitters”; private barrel menu-only, no mapped PDF. Standard aromatic bitters distinguished from orange/cocoa bitters and Amaro di ANGOSTURA; no venue bottle guarantee.
- Product notes/search/recall respect the selected original field. Fortunate Son exact presentation line reveals its qualified product note in place, preserving original source text and separate build line. No new catalog record or change to the original PDFs and recipes.
- 439/439 local and Node22/24 CI; [PR #46](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/46) merged, Pages verified and 13 live paths byte-identical. Actual 320×568 exact field search, one-card recall, original garnish note link and palate-first comparison succeeded without measured overflow. Explicit supplemental-result note opened/scrolled but actual focus remained BODY; candidate122 addresses that observed issue.

## Candidate cycles 116–118

- Mark literal same wording in recorded ingredient lists, excluding missing lists, placeholder N/A and altered quantities or spelling. Keep full source text and the existing recipe/allergen cautions.
- Mark exact identical original training lines only within the same field; never equate a garnish with an ingredient or infer the current recipe.
- Actual 320×568 zero-profile product recall: two footer links were 32px high; native checkbox glyph was 17px inside a 191×44 label. Refine had five small glyphs, each within a 44px-high associated label. Enlarge footer links to 44px, prevent checkbox flex shrink and report label-covered vs genuinely short targets as separate metrics while retaining historical raw counts.
- 435/435 local and Node22/24 CI, [PR #45](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/45) verified Pages success and 13 byte-identical live paths. In actual 320×568 desktop Chrome practice and Refine effective short targets 2→0; both exact comparison examples have no measured overflow.

## Candidate cycles 113–114

- Optional study products practice uses 18 named source-backed ingredient cards, 15 in original training-only scope, exact selected examples, 10+8 bounded batches, independent pause/resume and no new persisted scores.
- Compact overlapping menu sections reduce duplication, exact navigation/return and source scope preserved.
- 428/428 local automated checks, 44 exact asset hashes, unchanged beverage catalog. Publish and measure actual narrow rendering separately.


## Candidate cycles 110–112

- One-step exact menu-section browsing from Service brief; contextual return preserves origin and focus, including multi-section cocktails.
- Source-only menu ingredient evidence for Charleston Fresh & Veggie, Irvine’s Vodka and Zing Zang Bloody Mary Mix. Source boundaries prevent misleading training page/PDF claims.
- Exact recorded ingredient links reveal specific product note; canonical drink links preserved.
- 425/425 local tests, 44 release hashes, identical beverage catalogs. GitHub CI/Pages and actual narrow-width verification pending.


## Candidate cycles 107–108

Source-dated menu section discovery for all 30 listed cocktail profiles (38 overlapping section placements). The existing Service brief shows the relevant sections and source, and Refine adds an optional counted Cocktail menu section selector, composable with the existing filters and exact URL return. Historical profiles remain searchable when no section filter applies. No prices, time eligibility, actual stock or menu guarantees. 417/417 local tests, 44 verified release assets and unchanged catalogs. Deployment to verify.


## Candidate cycles 104–106

- Corazón Reposado producer reference in both Blanche cocktail versions: 15 ingredient-only product notes, 20 original associations across 14 cocktails, 11 recorded ingredient lines separately; the canonical Branca Menta producer note remains.
- Supplemental lookup and reciprocal recipe links show recorded menu status, with menu-listed results first.
- One-step exact original version comparison from the Service brief, preserving Vol. 3 menu allergy warning and historical Vol. 2 scope. No altered recipe or ingredient amounts.
- Local full check 411/411 after fixing a selector collision; 44 release hashes and unchanged matching catalogs. Publication/actual mobile-width verification pending.


Two quality corrections: authored flex/grid styles could defeat hidden attributes (observed unfiltered home Study terms height 44px), so explicitly enforce hidden semantic state. Brancamenta already exists as Branca Menta: consolidate extra producer/menu evidence into that stable profile, add source-specific reciprocal Hooo Lawd links and aliases, leave original independently reviewed data unchanged. 14 ingredient-only notes remain; one producer note now canonical. 407/407 checks and 44 hashes; PR #38 merged main 733cc0b9, Node22/24 CI51698659127 and Pages51698827612 passed; eleven paths exact. Actual 320px hidden Study terms display none/height0 and Brancamenta canonical search/reverse confirmed.

---

# December 24, 2026 · cycle 102 (tested candidate)

Direct original-field technique vocabulary jumps to one disclosure, preserves current training field; stale vocabulary start cannot open an unintended round when query is cleared. Grouped 99–102 educational release: 405/405 tests and 44 hashes; pending CI and actual Pages.

---

# December 24, 2026 · cycle 101 (tested candidate)

Optional source-backed vocabulary recall integrated into existing study tools, 12 unique definitions with selected-profile exact examples, independent pause/resume and 10+2 new-card batches. No new app screen or permanent score, hidden on unfiltered home. 403/403 checks and 44 hashes; pending grouped release.

---

# December 24, 2026 · cycle 100 (tested candidate)

Seven scoped training technique meanings, 26 term/profile associations across 17 original sheets and 27 exact original field-line excerpts. Optional disclosure within original training build, no new recipe information or altered original lines. General definitions not substitute for current house instructions; nested return preserves open state. 400/400 tests and 44 hashes; pending grouped release.

---

# December 24, 2026 · cycle 99 (tested candidate)

Five scoped general ingredient definitions in the existing ingredient note disclosure. Ten verified line-linked term/profile associations across nine cocktails; original training and catalog lines separate, no inferred house formula, allergen status, stock or product listing. 398/398 tests and 44 hashes; pending grouped publication.

---

# December 24, 2026 · cycle 98 (published)

Ingredient product-name search now displays distinct supplemental results, retaining original profile count and exact training source lines. All 15 names searchable and 19 recipe associations discoverable with the existing filters, not tasting or generic ingredient inference. Direct note jump and exact return, stale-query checks, no new profile records. 396/396 tests and 44 hashes; PR #36 main a3cca1e9, Node22/24 CI51696062450, Pages51696273963, eleven paths exact; actual 320px Caffè Borghetti 0 profiles + separate 3 references, direct note opens, exact focus on collection return; Wine hides panel; no measured overflow.

---

# December 24, 2026 · cycle 97 (tested candidate)

Ten exact source crosslinks connect recipes sharing three supplemental products (Borghetti, Tempus Fugit cacao and Munyon’s Paw-Paw). Direct note-to-note navigation and exact Previous restoration, preserving original source lines and scope. No new profile records, no sensory or recipe claims. 392/392 checks and 44 release hashes, pending CI/Pages.

---

# December 24, 2026 · cycles 95–96 (published)

Source links in optional product notes now have flexible 44px targets, distinct accessible reference labels, exact original URLs and one checked date. Grouped 95–96: 390/390 tests, 44 release assets and unchanged catalog data. PR #34, merged main fb9bbadf, Node22/24 CI51693509000 and Pages51693706915 passed; eleven exact paths. Actual 320×568 source links increased 17→50.5/44px, no measured overflow.

---

# December 24, 2026 · cycle 95 (published with cycle 96)

Five additional exact recipe ingredient references, 15 total across 19 original training lines in 12 cocktail profiles; 10 named recorded ingredients separately. Source-specific producer and one dated blind review; no new venue bottle, recipe, strength or inventory assertions. 389/389 tests and 44 release hashes; published in PR #34.

---

# December 24, 2026 · cycles 93–94 (published)

Direct ingredient product-note jump from the existing profile section chooser or exact original training Ingredients field; a single optional disclosure focuses without changing the profile route or closing training. No new control for unrelated recipes, no duplicated source facts. Grouped 93–94 candidate: 387/387 tests and 44 release hashes verified. PR #33 main fc2b558c, Node22/24 CI51692389263, Pages51692581290 success; eleven live paths matched. Actual 320×568 training button 223×67.6, focus note section at top118, original page23 separate, no measured overflow; source links were 17px tall and are next for enlargement.

---

# December 24, 2026 · cycle 93 (published with cycle 94)

Ten ingredient-only product notes (Brugal 1888, Bulleit Bourbon, Papa’s Pilar Blonde, Caffè Borghetti, Tempus Fugit cacao/menthe, Chareau, Carpano Bianco, Hoodoo, Ancho Reyes Verde) scoped to 13 exact original training lines across ten cocktail profiles. Five exact recorded ingredient lines also shown separately. Optional in-profile disclosure, no new standalone catalog entry, no new availability or actual recipe/strength claim. Verified 386/386 local tests, 44 release hashes and identical source catalogs; published in PR #33.

---

# December 24, 2026 · cycle 92 (published)

Compact search scope switcher replaces two long stacked scope buttons with three short explicit choices (All text, Ingredients, Tasting). Visual check mark and selected border/background, aria-pressed state and accessible names including visible words; minimum 44px targets. All text clears only specialized corpus and tasting stage, not query or other collection restrictions. Existing toggle behavior, training and broad widening remain. Actual baseline 320×568 group height96 broad/205 tasting, indistinguishable pressed/unpressed background and border after hover; actual 320×568 Chrome broad 96→44px, tasting 205→133px, same width247; three 44px controls same row, active check/gold border and dark purple background, no measured layout issues. Two red-to-green regression groups and label-in-name check, no data or index changes. PR #32 main 36094df7, 384/384 local and Node22/24 CI51690717343, Pages51690888570 and ten live paths exact. Honey roast-chicken Palate32 → All text116, query/dish retained and stage hidden.

---

# December 24, 2026 · cycle 91 (published)

Existing Strength evidence selector now includes counted numeric product reference ABV bands (≤15%, >15–40%, >40%) without new dashboard or actual-pour claims. Current distinct catalog 223 qualified numeric references partition 15/78/130; 11 menu designations and label/recipe/vintage-unconfirmed strengths remain separate. Predict exact evidence counts under current remaining restrictions, while keeping dish and tasting-stage counts correct; existing sorts and URL scopes unchanged. Visible range note and explicit zero-result unconfirmed-strength recovery (e.g., all 36 Wine references need label/vintage confirmation). No data or ABV changes. Three red-to-green groups, old benchmark and scope tests intact; PR #31 main 50ae9b48, 382/382 local and Node22/24 CI51689888700; Pages51690058714, 11 live paths exact. Actual 320×568 dropdown 215×44, exact 15/78/130 range options; 15 ≤15% results all Reference ABV; Wine 0 then one explicit recovery returns 36 Wine with unknown strength, no layout issues.

---

# December 24, 2026 · cycle 90 (published)

Cross-reference the supplied original training ingredient lines separately from the catalog ingredient list. 16 new training source rows (3 exact names, 13 scoped name-level) plus 16 catalog rows yield 17 unique recipe/product navigation pairs across 15 cocktail profiles and 13 products. Reciprocal links show original page and literal source line separately from the recorded catalog line. Snake Oil Salesman page 11 is a training-only Corazón Blanco reference, not a claim about its separate catalog Silver ingredient; follow it directly to the original build disclosure. Existing source lists, comparison and study remain verbatim. Distinct training/catalog/reverse link focus and reading position restored. Three red-to-green groups. No data, recipe, bottle or source claims amended; PR #30 merged main 69f51550, 379/379 local and Node22/24 CI 51688869528; Pages 51689103113, 12 live paths exact. Actual 320×568 Big Lebowski reference Svedka catalog and training page23 exact lines, control 130.5×56.9px, no measured layout errors. Original link → SVEDKA → Previous restores exact training focus and open disclosure. Actual Corazón Blanco reverse → Snake Oil source page11 opens original, separate catalog Silver plain text.

---

# December 24, 2026 · cycle 89 (published)

Connect recorded cocktail ingredients to separate product-reference profiles and reciprocal cocktail links within the Service brief. Seven exact normalized product names and nine explicitly scoped name-level recorded-line mappings span 14 recipes and 13 separate products. Retain all original ingredient lines; name-level links show the full separate reference and do not confirm actual bottle, recipe, stock or variant. Unknown or ambiguous products, unresolved identities, missing or renamed targets and duplicates are not guessed. Existing Back/previous-profile navigation restores the exact originating link and reading position. Four red-to-green groups and duplicate-case guard, no catalog or source changes. Actual baseline Espresso Old Fashioned named Old Forester Rye and Licor 43 as plain text, no direct product links. Initial full run exposed static rendering contract and test-worker heap limit; retained no-link rendering fallback and split 141 advanced/service groups 94/47 without deleting or weakening tests. Complete rerun 376/376; grouped with cycle 90 in PR #30, final 379/379 and live asset/browser verification.

---

# December 24, 2026 · cycle 88 (published)

Tasting-only search now offers an optional stage selector (All stages, Palate, Aroma, Body, Finish). Each option includes the exact prospective count while preserving all other restrictions, including dish and Saved group; all terms must occur within the selected stage and only exact matching original notes display. Default all-stage unchanged; narrow flavor themes separately and clearly, preserve the selected stage in URLs and empty recovery, clear on mode switch. Smoke 26 across stages, 9 palate and 7 finish; dry 43 overall, 7 palate and 34 finish. No sensory evidence, pairing or personal-data changes. PR #29 main 3c9bbad0, 372/372, Node22/24 CI 51686133960, Pages 51686360181 and 11 live assets exact. Actual 320×568 Chrome: smoke stage options 26/9/16/0/7, Palate 9 cards with exact Palate rows, Finish 7 with Finish rows. Body 0 → explicit recovery 210 body-reference profiles, stage retained. 168×44px control, no measured overflow. No physical-device or sensory verification claim.

---

# December 24, 2026 · cycle 87 (published)

Optional “Search tasting notes only” narrows ordinary search to exact recorded palate, aroma, body and finish word beginnings. Omit unresolved identity-only and explicit negative/unknown clauses; display exact whole original notes with conditional/style/recipe scope, with best-match ranking exact words then palate. The broad query and all filters remain available, while this scope shares in collection URLs, preserves empty recovery and never conflicts with ingredient/training mode. Open a result directly to its existing tasting section. Actual catalog computation: honey 159 broad to 68 tasting, pear 52→18, coffee 36→15, smoke 35→26; 349 eligible profiles and 2,980 original note rows. No new catalog or source claims. Five initial red-to-green regression groups, strengthened negative clauses and prospective dish counts. PR #28 merged main 579a4a02, 369/369 local and Node22/24 CI 51685129418; Pages 51685340467, 12 live paths exact. Actual 320×568 Chrome honey 159→68, first Blanton’s Gold with exact Palate/Aroma honey; opening aligns tasting section to reader top, closing restores 68 and mode, no measured layout issue. Physical phone and assistive tech unverified.

---

# December 24, 2026 · cycle 86 (published)

The dish finder now predicts the number of reviewed suggestions under the current drink filters if each dish is selected, independently of the current dish itself. Retains the global count and offers an optional “Only dishes with matching drinks” checkbox, with understandable empty results, unchanged search/selection state until explicit choice, and a 44px flexible label. Actual baseline Wine/Citrus: four global Crabcake Benedict suggestions but zero filtered results; 16 of 42 dishes have prospective matches, Redfish two. Seven exact corpus/scope scenarios checked across all 42 dishes; three initial red-to-green groups, additional delayed-query and CSS checks. 364 tests at independent cycle checkpoint; included in PR #28 with 369 tests. Actual 320×568 Wine/Citrus shows 0 in selection/4 overall for Crabcake Benedict; matching-only narrows to 16 dishes, Redfish 2 current/13 overall and selecting yields 2 without clearing Citrus. Checkbox 44px tall; no measured layout issue.

---

# December 24, 2026 · cycle 85 (published)

Pairing result cards now consolidate the repetitive reference-confirmation sentence into their existing editorial/reference-dependent scope line. All 718 exact pair reasons preserved; 406 generic-only Consider panels can disappear, and the 312 relationships with specific heat, overpowering or sweetness cautions retain those exact warnings. Full guidance unchanged in profiles, comparative views, study and examples. No catalog data or sensory claim changes. Two regression groups. PR #27 main `f4f7b118`, 359 tests, Node 22/24 CI, Pages 51682891078 and ten live paths verified. Actual identical-width 1792 pairing block 206→149px; exact reference scope and reason present, full profile note unchanged, Casamigos ceviche retains both specific cautions.

---

# December 24, 2026 · cycle 84 (published)

Recovered interrupted collection reading state: stable pagination and scroll are checkpointed on Load More, pagehide and hidden visibility in the existing tab history entry. Actual direct 72-result query previously reloaded as 42 rendered cards at the page top. Valid same-entry reload renders the expanded list and restores bounded reading position after render without stealing focus; fresh links, profile, study, pending query/menu and malformed checkpoints remain safe. Route changes clear the marker and repeated unchanged checkpoint events do not write. Three regression groups, no persistent storage or catalog changes. PR #26 merged main `f10366f8`, 357 local tests, Node 22/24 CI, Pages 51682054719 and nine paths exact. Actual same-entry Chrome reload retained 72 cards; initially scroll 0, once settled restored exact 11913px. Prior release rendered only 42. No claim of instantaneous or installed-phone restore.

---

# December 24, 2026 · cycle 83 (published)

A result-row “Edit search” / “Search selection” action focuses the original search input and selects the current words, without changing query, filters, results, history or saved data. Existing search form handles subsequent typing/submission; no second field, mode, or permanent control preference. Actual short 320×568 service result placed the search field 2,297px above screen; one touch-sized action avoids the long return scroll. Two new DOM regression groups; 354/354 tests locally. PR #25 merged main `18cb71a6`; 354 tests, Node 22/24 CI, Pages 51681200925 and nine live assets. Actual 320×568 result row Edit search 44px, vanilla field moved from top -2309 to 111px, focused/selected all seven characters, same 72 results/dish/fruit. Enter pear returned 12 same-scope results; zero measured overflow.

---

# December 24, 2026 · cycles 81–82 (published)

Direct service links now open in the appropriate existing collection/result destination rather than showing the generic hero first. Submitted-search-like query links focus the result count; filtered collection links focus the collection title; known explicit anchors win. Plain home, invalid filters, direct profile and restored navigation remain unchanged, and a delayed food menu cannot re-jump or steal focus. At 320px, dish/flavor controls were too narrow even to display “Fruit”; stack them at <=380px, leaving 390px and wider two-column behavior. Four new regression groups. No change to catalog, food, pairings, saved data, or storage. PR #24 main `fac3b5d6`; 352 tests, Node 22/24 CI, Pages 51680639443 and nine live paths matched. Actual Chrome fresh 320×568 dish title top23px/focused stageTitle; 215px client select widths and unchanged 390px two-column layout, no measured container overflow.

---

# December 24, 2026 · cycle 80 (published)

Improve Best match without narrowing broad search eligibility. Word beginnings in direct fields precede word beginnings in contextual text, then embedded partial-word matches; the existing name, alias and relevance tie-break still operates within tiers. Searching “pear” previously ranked Spearfish #1 and three mint-related hits before actual pear references; candidate ranks real recorded pear notes first while retaining all 52 results. Prefer whole/prefix-word explanatory excerpts and visibly label partial-only matches. Incremental typing, exact name/alias, explicit sort, ingredient/training restrictions, data and provenance remain intact. Three red-to-green tests; PR #23 main `838577e9`, exact tree, 348 local tests, Node 22/24 CI and Pages 51678391155, nine live paths matched. Actual Chrome update/reopen verified 52 pear matches, true pear notes first five, Spearfish #46 and visibly partial-word; ice top two Iced/Southern Sweet Tea; exact Spearfish name alone returned it. No physical-device claim.

---

# December 24, 2026 · cycle 79 (published)

Expanded existing flavor filter vocabulary using exact recorded notes, not new sensory descriptions. The full before/after index comparison identifies 41 additional supported note relationships: 21 Fruit, 3 Citrus, 9 Herbal, 7 Spice and 1 Roast, no removals. Six previously omitted Fruit profiles and one conditional Spice profile now qualify (all other membership counts stable). Explicit named descriptors such as fig, honeydew, mandarin, chamomile, dill, cassia and cacao; no generic botanicals, inferred coriander stage, invented flavor, or change to catalog or pairing data. Two red-to-green regression groups and exact-count checks. PR #22 merged main `05aee78d`, exact tested tree; 345 local tests, Node 22/24 CI, Pages 51677773410 and nine live paths verified. Actual Chrome update/reopen: Far Niente Fruit 0→1 (Honeydew, nectarine), Corazón Blanco Spice 0→1 (conditional Aroma charred jalapeño).

---

# December 24, 2026 · cycle 78 (published)

Flavor evidence accuracy: spearmint falsely matched “pear” and peppermint falsely matched “pepper.” Live Redemption Rye's Fruit match explicitly quoted spearmint. Whole-word common inflections retain genuine pears and peppers, including peppercorns, while retaining mint notes under Herbal and exact broad-search text. Whole-catalog index diff: 10 misleading note matches removed, zero added; 4 fewer falsely classified drink/theme relationships. Unchanged catalog, tasting claims, sources, recipes and pairings. Two new regression tests. PR #21 merged main `f5ac3f96`; 343 tests, Node 22/24 CI, Pages 51677222031 and nine live paths verified, exact tree. Actual worker update/close/reopen; Redemption Rye Fruit and Suntory Toki Spice no longer falsely match, both correctly match Herbal, and Redemption High Rye’s genuine red-berry Fruit match remains.

---

# December 24, 2026 · cycle 77 (published)

Mobile navigation: actual 320px viewport showed unnecessary horizontal scrolling (265px client width, 447px content) in HoneyDew's profile breadcrumb. Both mobile breadcrumb trails now wrap, and only the duplicate current-profile name is visually concealed on narrow screens; full title, semantic current label and ancestor links remain. Existing test-only fixture now offers 568/720/844px heights and reports available profile reading height. No beverage/menu/recipe changes. PR #20 main `1f2c46b7`, 341 tests, Node 22/24 CI, Pages 51676354969 and 11 live paths verified. Actual desktop Chrome HoneyDew list 265/447→265/265px (no sideways scrolling), 50→44px height, three 44px links. 320×568 section chooser and nested return worked; 390×844 and 768×844 had no measured overflow. Desktop full current crumb remains visible. No physical phone or VoiceOver claim.

---

# December 24, 2026 · cycle 76 (published)

The test-only responsive fixture PR #18 deployed with 336 tests and no functional change. Real 320 CSS-px desktop Chrome iframe identified a 23px profile-hero strength overrun and actual horizontal reading scrollbar. This candidate bounds and wraps mobile strength, reduces only <=380px long-heading size with a relative clamp, and restores 44px targets for the menu link and original-build Source details. The probe flags horizontal overflow in the vertical reading pane and records title geometry. No data, research, Saved, practice or recipe changes. 339/339 local tests, Node 22/24 CI and 44 release hashes passed. PR #19 merged main `4d8992c58b26d84ae40bc13b91b5e165c32cb9a1`, exact tree `616148784f8b2c2b5c545175a531f05d363df62c`, Pages workflow 51673266065 success. All ten inspected live paths byte-identical. Actual Chrome update banner, close of own fixture tab/reopen: menu link 30→44px, Source details 35→44px, Big Lebowski hero scroll 288→265px at 265 client, vertical reader scroll 308→305px at 305 client, no horizontal scrollbar even expanded original build comparison (all eight comparison rows 243/243px). Angel’s Envy title 238→132px at 320 width, 30px relative heading; at 390 remains 36px. All actual geometry observed in connected desktop Chrome at fixed CSS widths, not physical iPhone/touch/VoiceOver or WCAG conformance.

---

# December 24, 2026 · cycles 74–75 (published)

Interrupted practice now pauses in all four modes, preserving progress, deferred/unseen queues and reveal state. Resume appears only for the matching currently eligible source set, with explicit End practice and guarded pending-search behavior. Same-tab reload recovery stores a bounded versioned queue of IDs and position, not answer text, permanent history, Saved or Recent; storage denial leaves in-page pause usable and reports if stale reload recovery cannot be cleared. Ten new regression tests (334/334 local tests passed after correcting an intermediate hidden-notice selector collision); no beverage, menu, pairing or source changes. PR #17 merged main `e179f2ca8be800185e9357681824aba473836b59`, exact tree `e1c4053c9c1e14dcfc9433c8830ee418a9b2f952`, Node 22/24 PR CI passed, Pages deployment 51668742027 succeeded. All eight cache-busted paths matched tested bytes, including JS, CSS, SW, both catalogs, menu, index and root index. Live Chrome observed the update-ready banner with the preceding worker, then closing only the two synthetic tabs and reopening presented the new controls. Marked Snake Oil Salesman for later, revealed Grasshopper at 2/10, paused and resumed identical answer; same-tab reload again offered 2/10, identical 571-character visible original-build answer, and End practice restored Study builds (25). No physical iPhone or VoiceOver claim.

---

# December 24, 2026 · cycles 72–73 (published)

[PR #16](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/16) merged main `57ad62507f5968500f0c1c6905907c50d1b114de`, exact tested tree `ead59894eef0adc9db98dab340bb0da6f4cb4519`. Both Node 22/24 checks passed (324 local tests), GitHub Pages deployment succeeded, and eight cache-busted live paths including both changed JS modules, CSS, SW, catalog copies, menu and index matched exactly at 3:44 PM ET. More specific ingredient-reference terms and supported themes across all cocktail/mocktail related choices replace generic category filler, duplicate named modal close fixed, and menu check-date scope clarified. No catalog/pairing changes. Desktop Chrome service, comparison and actual cache-integrity checks passed for the prior release; mobile-width, physical iPhone, VoiceOver and real disconnected operation remain unverified.

---

# December 24, 2026 · consolidated release (published)

## Verified deployment · December 24, 2:59 PM ET

The full candidate was successfully uploaded as `c2c1c8902e33ba9679537f4fd548f04689310dd0`, exactly matching the locally tested tree `5726ed6a238e548e5ea44e0f3c1888bfc3f78c55`. [PR #15](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/15) passed Node 22 and 24 CI and merged at `191b604c76ce9f0d911cd8845edd352366e4aca4`, same exact tree. All 47 cache-busted live paths (44 pinned assets, root entry, compatibility catalog, and service worker) matched the tested release by SHA-256. The prior publication limitation is resolved; real-device iPhone/VoiceOver/installed PWA behavior remains unverified.

## Pre-publication verification (historical checkpoint)

The locally tested runtime/data checkpoint is commit `73ba420a30ddd616b82fd39a51ee9ad2f8caa17b`, tree `10cf9f5a72ff0e6e63115ee9c69cfe073574908d`, release identity `04e2a0bd122fed075dd5ac11`. Subsequent documentation-only consolidation does not change the tested runtime/data.

At the 14:38 ET check, remote `main` was still `aa9130dc463cfd8c5f43e9f010b710c8607055a4` (merged [spirits audit PR #14](https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/pull/14)); no remote development branch was returned. Cache-busted downloads of the [live application](https://papasmurf0098.github.io/Voodoo-Dink-Library-II/) catalog, compatibility catalog, service worker and application JS were byte-matched by Git blob hash to that published main, not this candidate. The outstanding publication approval was not retried. No later feature is claimed live.

| Measure | Published main | Tested candidate |
|---|---:|---:|
| Stored / distinct drink records | 359 / 358 | 360 / 359 |
| Individually reviewed December records | 265 spirits/whiskey + six wine | All 359 original + one sourced seasonal addition |
| Active / stored dishes | 41 / 44 | 42 / 45 |
| Editorial drink–dish relationships | 696 | 718 |
| Automated tests | 57 previously verified | 320 freshly verified |

Independent data reconciliation: all 359 prior stored IDs and their archived `sourceRecord` are unchanged in identity/provenance, all 360 current IDs have exactly one ledger row, and all 696 old canonical drink–dish links survive (668 exact pair objects, 28 updated evidence/reasons, plus 22 new links). All 42 active dishes have at least two suggestions. The existing duplicate-to-canonical mapping remains intact. The candidate does not change any previous numeric reference ABV; Spearfish Amber's source-scope text is clarified without changing 5.4%.

The current review ledger outcomes are **186 corrected, 156 verified against scoped references, seven partial, ten unresolved, one added**. Thirty-five distinct profiles retain Low confidence. See [research ledger and limitations](RESEARCH_AUDIT.md), [per-record audit](audits/recursive-review.json) and the three dated pairing expansion ledgers.

## What changed across the 71 tested functional cycles

- **Service and tasting:** palate-first source-scoped previews; concise Service briefs; exact matching notes; related-reference explanations; range/identity caveats; numeric-strength and confidence distinctions; no fabricated venue bottle, recipe, sensory, inventory or allergen claims.
- **Search and dish discovery:** direct beverage match priority, exact ingredients and original training fields, clear lexical match excerpts, filter-aware counts, narrow-scope recovery, dish-name/component/service lookup, exact historical dish-link context, menu additions/corrections and 22 evidence-scoped editorial links.
- **Comparison:** two-drink tasting/strength/evidence, exact recorded ingredient lists, original training build comparison when both source pages exist, dish-specific comparison and named return to the exact reading position.
- **Training:** all 25 supplied cocktail pages have readable source-exact ingredients, batch/build, ice and presentation; optional tasting, builds, pairing and style recall, bounded no-repeat continuing rounds and deferred review; source references remain distinct.
- **Privacy and reliability:** private Saved groups, merge-only v1 backup preserving unavailable IDs, retry/Undo and storage failure recovery, separate route/device preferences, progressive independent menu load and validated data.
- **Offline and accessibility:** coherent pinned releases, exact optional PDF continuity, explicit offline check/repair, accessible section chooser and focus restoration, optional keyboard shortcuts, no runtime dependencies or backend.

The detailed sequence, acceptance tests, measured synthetic interactions and retained caveats are recorded in [BACKLOG.md](BACKLOG.md), [METRICS.md](METRICS.md) and [NEXT_SESSION.md](NEXT_SESSION.md).

## Pre-merge release gate and outstanding device checks

Local Node 24.24.0: `npm run check` passed 320/320, including 44 pinned asset hashes; `node scripts/check-build-transcription.mjs` matched 237/237 normalized lines to their own source PDF; cumulative `git diff --check aa9130dc..73ba420` clean. Catalog copies byte-identical (Git blob `103d4fcb660a99bb0ec744cf67ea376c2c9072fe`, 2,696,785 bytes); review ledger blob `fed219f82c7101404ee1f60e42ef8de1b2839989`, 3,837,748 bytes. The runtime/data checkpoint Git bundle was independently verified recoverable.

Before publishing: obtain the required publication approval once, use the exact tested branch and deduplicate identical catalog blobs, verify remote tree contents, open a PR, pass Node 22/24 CI, merge and byte-check deployed Pages. Prior canceled/pending publication requests must not be repeated automatically. Keep existing live main working until that gate succeeds.

First priority after publication is actual mobile/browser QA at 320/390px, larger text, VoiceOver, native touch/keyboard, real service-worker update/offline and PDF-viewer behavior. The available local Chromium wrapper lacks its executable and the previous cloud browser could not reach the local preview. Simulated DOM/worker tests do not establish real device usability, timing, accessibility conformance or successful on-phone cache behavior. Unresolved product/venue identities, flight components, exact batch recipes and current stock remain evidence-limited; no more blanket re-review or speculative features.

---

# Internal release iterations — September 18, 2026

## Cocktail-specific build-sheet links

- Added individual PDF links below the cocktail profile title for all 25 existing cocktails with recipe pages in the user-supplied `25 Update lates 9-18.pdf`. Each PDF preserves its complete original page, including photograph, ingredient quantities, preparation, ice, glassware/garnish and highlighted annotations where present. No inferred measures or substitute classic recipes were added.
- Eight existing cocktail profiles have no individual recipe sheet in this source: Voodoo Private Barrel Old Fashioned, Bellini, Aperol Spritz, Mimosa, Boujie Mimosa, Endless Bloody Mary, Happy Hour Margarita and Old Fashioned. Each explicitly displays “Build sheet not supplied” instead of a misleading link.
- The source also includes two mocktails, a brunch price overview, and Witches Brew (not an existing profile). These were not added or published because this change is limited to matching existing cocktails. Historical Pimp Chalice, Voodoo Child, Blanche Vol. 2 and DePeache Mode remain historical; Vol. 2 and Vol. 3 use different source pages.
- Ingredient data, flavor profiles, pairings, menu status and all other drink families are unchanged. Notes identify the Big Lebowski cream conflict, Breakfast Old Fashioned sugar conflict, unspecified frozen-drink batch quantities, missing Borghetti unit and selected batched-pour ambiguities. The source details caution that a complete source page is not necessarily a complete upstream syrup/infusion/batch recipe.
- Recipe mapping: `js/build-sheets.js`. Source SHA-256: `319da5fbec8567b37b3e514f5c412cc1ded7e60ee5dddc0bd36d04f1331b690c`. Reproduce using `python scripts/extract-build-sheets.py /path/to/source.pdf` with pypdf. Verify with `python scripts/verify-build-sheets.py /path/to/source.pdf` using Poppler and Pillow.
- PDFs load only when opened, not on application startup. Successful full responses are cached on demand for offline reuse; first access requires connectivity. The new runtime module is part of required offline installation. No third-party document hosting is used.
- Validation: 47 automated tests; all extracted pages checked against original text and page bounds, rendered for review, and pixel-compared to their corresponding source page. Original PDF syntax warnings do not change the rendered pages. Real-browser PDF-viewer and mobile visual QA remain outstanding.

## September 20 — menu subcategories and app-wide obsidian surfaces

- Moved category navigation out of the collapsed Refine drawer into its own always-accessible section above the collection views. Spirits use the order in the [venue menu](https://voodoobayou.com/menu/), checked September 20: Vodka, Gin, Rum, Aperitifs, Tequila, Mezcal. The additional retained sloe-gin reference remains under Other liqueurs. These counts describe library records, not confirmed venue inventory.
- Preserved internal category keys and existing deep links; Aperitif is displayed as Aperitifs. Switching family resets the category. Subcategory selection remains intact when a drink profile is opened and closed.
- Extended shared obsidian surface tokens to navigation, filters, native selects, Saved/Recent controls, profile facts, tasting notes, pairings, related drinks, Accuracy & Sources, sharing, notifications, empty/error states and controls. Green and gold remain functional accents against dark purple surfaces, with readable opaque fallback backgrounds for browsers without blur support.
- Mobile categories use two columns and 44-pixel minimum button height. Existing focus indicators, reduced-motion behavior and drink-tray navigation remain intact.
- All 43 local tests pass. No catalog or pairing data changed. Updated the offline cache version. Rendered visual and real-device verification remain outstanding; the previously provided preview browser blocked local access. This update does not claim a new visual browser check.

## Obsidian glass / interactive drink tray

- Added a photographic-style tray hero inspired by the supplied composition, replacing the human centerpiece with four glasses. Wine → Wine; shot → Spirits; old fashioned → Whiskey; coupe → Cocktails. Hotspots use native, named links and clear stale collection filters on ordinary activation.
- Retained all family tabs, search, filters, Saved/Recent, pairing discovery, evidence disclosures and profile functionality. No drink or food data changed.
- Introduced near-black purple surfaces, translucent glossy borders, yellow-gold and green accents, rounded cards and soft star shimmer. Reduced-motion preferences disable shimmer. Mobile uses numbered photo hotspots and a separate two-column category key; the photo is never cropped, so hotspot alignment does not depend on viewport size.
- New generated hero asset: `assets/drink-tray.webp`, 1536 × 1024, 111,064 bytes. Built-in image generation; full prompt and provenance are in `ASSET_CREDITS.md`. It depicts illustrative drinks, not venue recipes.
- Native labels remain usable without the photo. The optional image is cached for offline use without making successful image retrieval a prerequisite for app installation. Updated service-worker cache version.
- Validation: 41 local automated tests pass, including four hotspot destinations, clearing stale filters, focus, browser history, modified clicks and existing regression checks. Browser visual QA is outstanding: the provided cloud browser returned `ERR_BLOCKED_BY_CLIENT` for the local preview. No rendered desktop/mobile or real-device verification is claimed.

Before merging, visually inspect the hero at 320, 390, 768 and 1440 px; check labels and glass positions, mobile category key, 200% zoom, reduced motion, image-failure fallback and VoiceOver navigation.

Iterations 1–5 build on the merged September 7 catalog and velvet-purple design and left tasting data unchanged. The flavor follow-up below changes that data separately.

## Flavor and pairing follow-up

Catalog-wide structural/rule checks now cover 359 records and 696 visible suggestions. Six profiles received fresh tasting/ingredient-source corrections; the other 353 retain prior evidence with explicit re-verification gaps. Added contextual pairing cautions, supporting principles, per-record audit coverage and source-check scope in the profile UI. Corrected unsupported dry-finish, smoke and light-Pinot assertions. Preserved unresolved identities, all IDs and historical routes. Added the new module to required offline assets. See `RESEARCH_AUDIT.md` for exact scope and limitations.

## 1. Navigation and reading continuity

Fixed profile close history, related-profile Back/Forward, paginated collection restoration, and focus return. Direct links close into the library without navigating away. Bookmark controls update in place, retaining profile scroll and expanded sources. Profile cards use native buttons; modified browser shortcuts are left alone. URL validation moved into a dedicated module.

## 2. Complete discovery flows

Saved/Recent views distinguish an empty collection from hidden matches and provide an actionable recovery path. Every filter, including family, can be removed individually. Clear filters retains the collection scope. Discover uses only the current result set and is disabled when it is empty. Loading more appends cards and focuses the first new profile. Share links omit local filters and support manual copying when native sharing/clipboard access is unavailable.

## 3. Data and network resilience

Catalog and food requests run concurrently with deadlines that include JSON parsing. Invalid catalogs show a retry state; failed food details no longer disable the drink catalog. Food retry preserves the current search. Service-worker fallback covers transient server errors and slow/offline connections. Optional food, photos, and documents cannot make offline installation fail just because a request rejects. Cache cleanup remains scoped to this application.

## 4. Saved-library reliability

Added backup and merge-only restore with format/version/size validation, legacy ID normalization, and unavailable-profile counts. Invalid backups cannot erase saves. Blocked storage retains in-memory changes with visible feedback. Tabs synchronize saves/history/preferences; open profiles are not rebuilt for save updates. Recent-history clearing and collection bookmark removal have a ten-second undo action (kept available while the action is focused).

## 5. Release readiness

Back restores the prior profile's scroll and source disclosure state. Pending dish links survive a food-menu outage and resolve on retry. Recent view disables the inapplicable sort control. Added mobile safe-area handling, skip navigation, PWA icons/manifest identity, Apple touch icon, and a reproducible icon generator. Added a complete syntax/test command and GitHub Actions validation on Node 22 and 24.

## Validation and limits

- Local syntax checks and automated tests pass on Node 24.19.0. The test suite uses jsdom for DOM interactions and a simulated service-worker environment.
- The catalog retains 358 distinct profiles, 696 pairing suggestions, and 41 listed dishes. Both drink JSON copies remain byte-identical.
- This branch does not deploy or merge the application, add runtime dependencies, or claim a September 18 menu review.
- The cloud browser rejected the local preview URL. No desktop/mobile visual, real service-worker lifecycle, screen-reader, or installed-PWA verification is claimed.

Before production release, verify these on the deployed preview:

1. At 320–430 px, verify family navigation, long names, filters, bookmark/undo controls, profile scrolling, keyboard appearance, and safe areas.
2. Use VoiceOver and keyboard navigation to open/save/close profiles, traverse source disclosures, remove filters, and load more. Check focus return and reduced-motion behavior.
3. Visit online, install/add to Home Screen, then reopen a drink and dish link offline. Confirm cached catalog access and reconnect updates. An initial offline visit without a completed cache cannot work.
4. Download a backup on iOS Safari, restore it in a different browser, and verify native sharing as well as the manual copy fallback.
5. Test an update from the previous service worker with an existing Saved collection. Confirm current assets, retained saves, and no effect on other apps at the same origin.
