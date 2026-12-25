# Voodoo Drink Library · measured development scorecard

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

## Deployed 196 · comparison search stage accessibility
Optional one-click scope in explicit additional-review context: Finish52 other eligible candidates, dish intersection4 for PATRÓN/gator, 0 for Ketel/eggs with reversible controls. Preserved existing comparison, query, route, prior profile focus; no primary profile clutter. Three direct and 19 integrated tests pass; actual narrow UI after deployment pending.


## Deployed 195 · additive recall continuity
43→58 legacy compatible exact-signature migration; modern48→58/53→58 old batch/card/queue preserved and additions unique. 58 reference practice cards in six bounded batches. 27 integrated tests pass.


## Deployed 194 · second exact panel wave
53→58 independent references; additional aroma51→53, palate/texture53→58, finish51→53. No inferred missing stages or strength; all 53 prior references exact. Two targeted tests pass.


## Deployed cycles 191–193 · additional sensory scope and sustained recall
48→53 independent references (20→21 Whiskey); actual scoped eligibility aroma51 / palate-texture53 / finish51; full-body matches23→25, medium23→24, body forms34→36. All prior reference rows untouched. 48-ref paused practice appends 5 while preserving prior 38 queued cards; legacy 43 proof appends ten; partial missing finish shown explicitly in comparison. 22 integrated tests + 3 panel checks pass; no primary profile or dish changes. Full final New York 558/558 passes; initial full run exposed only obsolete 48-reference aggregate count, corrected to verified 53 and targeted green. UTC and CI pending combined batch. Next exact sources for Don Julio 1942, Tobalá and three gin panel entries documented in BACKLOG.md.


PR67 rounds 185–190 LIVE: main 62d41c54fc5298879ccd6f015a144209b4751fb6 exact tree b4b5c431462f3d9fad47b6db42e654e9eea414ff, runtime 761694e89e0bed6a166360ef. Full immutable186 548/548; combined New York and UTC 554/554, CI51750325777 Node22/24 success, Pages51750675217 build/deploy/report success; 16 exact public assets. 360 stored/359 distinct profiles,56 listed/59 stored dishes,774 active pairings,48 additional references (20 Whiskey),25 original sheets/237 exact source lines,44 release hashes. Seven newly covered brunch mains each 3–4 individually scoped suggestions, 25 total (all 749 old exact), and 4 old brunch records rechecked with item histories; no other prior beverage/food facts changed. Actual 320×568/200% CSS viewport: service dropdown Any56,Brunch11,Lunch45,Dinner45,Dessert5, client/scroll189/189, height64 width191px. Brunch Benedicts3; Dinner+Benedicts0 with Clear dish search45 and Show all services3 buttons each 97.2px height; clear service restores 3 while retaining words and active dish unchanged. Crawfish Benedict3, selected menu details include one side choice; practice evidence expanded links 78.4px high, 217px wide, 28px font, three distinct dish-specific labels, no measured issues/short targets, no heat-relief claim. Inspect profile / Back restored revealed answer and exact focus. Banana French Toast Sticks3 (Abita Root Beer, Acqua Panna and S.Pellegrino), Po Boys4. Original Fried Oyster Po’ Boy practice evidence links previously measured17px; now actual 78.4/117.6px high with 28px text and combined role, zero measured issues/short targets. No physical iPhone, VoiceOver, native touch, installed disconnection or actual venue bottle verification.


## Deployed cycle 190 · group spelling discoverability
Benedicts 0→3, Po Boys/Poboys 0→4, specific shrimp group name 1; exact aliases and false-fragment guards preserved. 73 related tests pass.


## Deployed cycle 189 · accuracy across prior brunch dishes
Four rechecked prior records, three component clarifications and one confirmation only. Common Benedict side choice now consistent across all three. Item-level history retained; zero relationship or beverage changes. 71 integrated tests pass.


## Deployed cycle 188 · zero-result dish recovery
Previously no actionable help for a plain no-match lookup; now one action with prospective counts, preserves other constraints. Measured synthetic cases Dinner/Benedict0→3, Wine-only Crawfish0→1, invalid query0→11, multi-constraint reset0→56. 13 related tests pass.


## Deployed cycle 187 · one-tap service scope
Before typing a service word was required to narrow 56 dishes; now native selection (Brunch11/Lunch45/Dinner45/Dessert5), supports query+matching count. No drink filter/route mutation until dish selected. Two new and 11 combined targeted tests pass, actual phone-width after publication pending.


## Deployed cycle 186 · brunch coverage
7 menu-listed mains; Brunch4→11, listed49→56, 25 new editorial suggestions (749→774), all prior exact. Two sweet/spicy dishes each three alcohol-free alternatives. 360 stored/359 distinct, no changed tasting or strength facts. New tests confirm exact IDs/options and study/inspection return; broad maple match adds one explicitly incidental pairing, not sensory evidence.


## Deployed cycle 185 · study evidence usability
Live184 before: three visible evidence links at 17px hit height (128/106/164px widths) on 320×568, 200% CSS root text. Candidate sets min44px, wraps links, scales source text. 30 targeted tests passed; actual after measurement pending publication. Full New York candidate check 545/545, git diff check and all 44 release asset hashes clean; same catalog copies. UTC/full CI and published measurement pending combined release. Brunch expansion preflight in BACKLOG.md confirms seven omitted dishes and research boundaries.


PR66 rounds 179–184 LIVE: main e1e7eacb565ece7b4d60c13e61f55ec81ff3362c exact tree 88d6928a2e1193af6b0497fce7ca3b4fe90165e9 runtime b95e0b60e250840ddfce10e6; full New York and UTC 544/544, CI51746551422 Node22/24 success, Pages51746892980 build/deploy/report success, 16 exact public paths. 360 stored/359 distinct,49 listed/52 stored dishes,749 active pairing suggestions,48 independent tasting references (20 Whiskey),25 original sheets/237 lines,44 verified hashes. Catalog copies byte-identical; 718 prior relationships preserved. Three stale aggregate integration fixtures verified against 31 new links (Maker’s Mark comparison additional prime-rib option, filtered dish count16→19, recovered dropdown43→50), all three green; aborted preliminary mixed candidate runs were not counted. Actual 320×568 CSS viewport with 200% root text: Fried Oyster Poboy lookup1 dish/4 choices (2 wines,1 beer,1 water), Lunch/Dinner, Study pairings4; results zero layout issues/short targets. Hanger Steak5 choices/Water1; selected S.Pellegrino evidence exactly 2 links, combined reference/guidance roles, dish-specific accessible labels, zero issues/short targets. Additional references48; Rooibos finish1 Glenlivet12; direct note finish first then texture/aroma; Back preserved query/selection, zero layout issues/short targets. **Follow-up found:** active pairing practice expanded editorial evidence has 17px-high inline links (3 visible in one tested card), although the profile evidence target is fine. No layout overflow; address practice scope and remeasure. No physical iPhone, VoiceOver, native touch, installed disconnection or restaurant bottle verification.


## Deployed cycle 184 · remove duplicate evidence actions
12 relationships show one fewer identical link, retaining every source role and original scope. New profile/practice regression tests pass; four menu-expansion checks green.


## Deployed cycle 183 · previously missing food menu coverage
7 location-listed main dishes added; 42→49 listed, lunch38→45, 718→749 reviewed editorial suggestions. 31 exact new relationships, four or five per dish, wine + beer + nonalcoholic all seven; whiskey alternative for three beef dishes. All 718 prior relationships and primary/derived non-pairing fields preserved. 79 integrated tests pass. No firsthand compatibility or stock claim.


## Deployed cycle 182 · menu service accuracy
Current location-linked menu confirms 17 existing items appear in both lunch/dinner sections. Dish lookup lunch21→38, desserts1→5; dinner38 unchanged. Each corrected record keeps its prior date, exact components and history. No additional item yet. Seven data checks green.


## Deployed cycle 181 · additive reference recall recovery
Before, adding five references to 43 changed the exact selection key and a paused revealed answer was lost. Now same-scope compatible checkpoints preserve the paused card, ten-card batch, all 33 queued originals and append five uniquely (38 remaining). Modern scoped snapshots prove scope and previously absent public IDs; a changed query or signature cannot restore/mutate the old round. Three direct tests and 11 integrated target checks pass; full current 539/539. Legacy 648 query/filter/sort combinations, 359 related rankings/reasons and nine primary flavor facets unchanged vs deployed178.


## Deployed cycle 180 · direct reference readability
A stage-selected profile now shows the requested field first (Glenlivet12 finish from second to first), retaining its other two exact stage rows and source scope. Direct ordinary profile unchanged; no extra tap or control. Fifteen related tests pass.


## Deployed cycle 179 · additional agave/amaro coverage
Five exact reference additions, 43→48 total and 20 Whiskey unchanged. Complete recall 10/10/10/10/8; explicit body 29→34, full21→23, medium20→23. Cinnamon additional12, finish7. Separate Vida 42% sample, existing unknown primary strength retained, previous producer finish unchanged. Fourteen related tests pass. Candidate only.


PR65 rounds 173–178 LIVE: main 3c1b568ccb97918d6601304dd38a8fb3de7b3209 exact tree 71160ad43d15fbd439cff5ef6cc3b7ac7aec8f3d runtime 0034b38ff9419ca5a9374fe1; full 533/533 local, explicit America/New_York and UTC both 533/533, CI51742607330 Node22/24 and Pages51742862889 build/deploy/report success; 15 exact public paths. Actual 320×568 desktop CSS viewport at 200% root text: 43 additional reviews, cinnamon 11 split aroma4 / palate-texture1 / finish6; finish cards all exact Finish field. Native select label width247px, select client/scroll245/245 and height64px, zero measured issues/short targets. Full body21 in additional palate/texture; ginseng + Whiskey + Spice aroma0→all-review1 preserves query/flavor, finish recall shows only finish and corresponding source. Inspect full note focused and all three stages; close restored revealed study and Inspect control. Rooibos finish gives Glenlivet12, comparison Glenlivet18 separate 40/43% samples, both Finish first then texture/aroma, exact two links; close restores one result, query and scope. Zero layout/short-target issues in measured search, texture, practice and comparison. 648 legacy search/filter/ranks,359 related ranks/reasons,9 flavor facets unchanged. 360 stored/359 distinct,42 dishes,718 pairings,25 sheets/237 lines,44 hashes, both catalogs/food/audit byte-identical. No physical iPhone, VoiceOver, native touch, installed disconnection or venue bottle verification.

## Deployed cycle 178 · exact reference breadth
Four standard Irish/Speyside body-stage gaps and one Jim Beam 7-year finish gap addressed by independently scoped tastings, 38→43 reviews and 15→20 Whiskey. Full-body matches16→21 (18 Whiskey), medium aliases16→20, explicit body forms24→29. Review-stage cinnamon result count9→11 (4 aroma,1 palate/texture,6 finish); all 43 practice records remain unique in 10/10/10/10/3 bounded rounds. 16 related tests pass; full current candidate 533/533 locally. Same 648 legacy query/sort combinations, all 359 related ranks and reasons and nine flavor facets identical to release172; no catalog/strength change.


## Deployed cycle 177 · scope-aware comparison order
Scoped finish search reorders the independent comparison only: both PiggyBack and standard WhistlePig 10 finish go from second to first row; original three fields per review and separate sample proofs/source links retained. Nine related tests pass.


## Deployed cycle 176 · matched-stage recall
In a single ginseng finish example, prior study revealed all three stage rows; narrowed practice now reveals one exact finish, with source and one-tap full inspection preserved. Different stage scopes with identical IDs do not resume the wrong round. Seven related automated checks passed.


## Deployed cycle 175 · narrow recovery
A zero-match review stage previously offered only clearing filters or manually choosing all reviews; now one counted action retains the original query and filters. Synthetic ginseng + Spice + Whiskey aroma0→all-review1, result focus restored.


## Deployed cycle 174 · additional review stage precision
Live 172 cinnamon returned eight mixed-stage results; after five new sources, nine all-stage matches. Three optional choices inside the existing native selector isolate exactly four aroma, four finish, one palate/texture. Full body16 in palate/texture, zero finish; same source text and matched profile IDs. Two tests red→green, 11 related passed.


## Deployed cycle 173 · five batch-aware references
Five explicit texture-stage gaps covered using separate independent sample notes, 33→38 reference entries and 10→15 Whiskey. Full body/bodied/weight forms 11→16, medium forms12→16, all body forms19→24; original exact query and count contracts retained with expanded data. Practice coverage 38 eligible unique cards in 10/10/10/8. Tests preserve date/ABV scope and exact query across navigation. No real-world sensory or venue claims.


PR64 rounds 167–172 LIVE: main 53d5a2a8359a4496a2a1c650d10c77c1719295f9 exact tree 0042671c7a5d9859d80452837f2e42a25efc1a70 runtime 514e0bace5323910ead80540; 524/524 local tests, CI 51739616032 Node22/24 and Pages 51739853142 build/deploy/report success, 15 public paths exact. Actual 320×568 desktop CSS viewport at 200% root text: Refine Whiskey 172→10 extra references with blank query, Study additional references (10); full body eight matches with exact PiggyBack full weight excerpt; ginseng + Spice one match with primary-flavor scope notice. Discover opened PiggyBack independent note focused at y133.56; comparison with standard 10-year displayed distinct 48.28% / 50% sample scope; close restored ginseng and Discover focus. Zero measured overflow/effective short targets in Refine and comparison. No physical iPhone, VoiceOver, touch or installed offline-disconnect test. All 44 release hashes, 648 legacy combinations, 359 related ranks/reasons and nine flavor facets unchanged as applicable; both catalogs, food and base audit unchanged.

## Deployed cycle 172 · body wording search
Same 33 references, synthetic full body 3→11, full bodied 4→11, medium body 5→12, medium bodied 0→12. Identical results and ranking across body/bodied/weight aliases; 19 explicit weight/body references only. Eight Whiskey matches for full body incl exact PiggyBack full-weight excerpt. No primary corpus changes or implied measured body. Differential check against release166: all 648 legacy search/filter/ranking combinations (including body wording), all 359 related rankings and explanation strings, and nine flavor facets identical.

## Deployed cycle 171 · discover additional notes without typing
Existing Refine opens one new source-mode toggle, no separate screen; 172 Whiskey results to 10 exact reference entries, Study additional references (10) without query. Prior family/sort, source-stage and training switching preserved. Two target tests green.

## Deployed cycle 170 · combined-corpus scope clarity
Chicory/ginger/nuts plus Roast remains exactly one Appleton; Limestone plus Dry impressions remains one Evan 1783, no match on Roast. One combined selector notice, same exact source excerpts/counts, accessible description and hide on clear. Targeted checks green.

## Deployed cycle 169 · discovery source detour
Actual release166 selected additional reference Appleton was y4758; profile title y302 after Discover (4456px gap). Single existing action now opens selected source directly just like result cards; no new control. Targeted tests show three scopes plus pending keyboard query, exact return; actual checked below.

## Deployed cycle 168 · further exact texture coverage
28→33 independent references, now ten Whiskey references without altering catalog or ABV. Seven targeted checks incl exact source, 33 unique bounded cards, search ginseng→PiggyBack and compare standard 10-year separate sample scope. No private barrel mapping.


## Deployed cycle 167 · source-scoped whiskey textures
Five formerly unestablished body fields now have separately scoped independent review observations. Baseline 512/512; targets 7/7 incl 28 cards in 10/10/8 bounded batches, exact sample scope, primary/venue retained. No new catalog IDs or negative-note claims.


PR63 round166 LIVE: main f986e0a19be6e4904bae8ba651b368335c256df4 exact tree 48c26e3d056aa63638419131337469e2061c6857 runtime 244e72a29962bb859b017682; 512/512 tests, CI 51736328289 Node22/24 and Pages 51736587494 build/deploy/report success, 15 public paths exact. Actual same 320×568/200% Appleton revealed practice now library-stage scroll/client 271/271 (was434/271), result-bar247/247 (was422/247), label247/247 (was422), select245/245 (was420) and 64px height, answer visible, zero measured overflows or effective short targets. Native phone/VoiceOver/touch unverified.

## Deployed cycle 166 · enlarged-text selection shrink

PR62 rounds 161–165 deployed main 241448530846b542103086365508f91ba5d6c36a, exact tree 5f36ec4d258360f12406a75476841817611b99b2, runtime 47bd60c69b03e1a82e16223b; 511/511 local, CI 51735311172 Node22/24 success, Pages 51735510337 build/deploy/report success, 15 public paths match exact bytes. All 359 related rankings/reasons, nine flavor facets, both catalog JSONs unchanged.

Actual release165, 320×568 desktop CSS viewport at 200% root text: chicory ginger nuts primary 0→1 additional Appleton, exact Jan 19 2024 43% sample finish excerpt, profile note focus top133. Appleton/Santa Teresa comparison 2 references, section y3876→133 and reciprocal focus return; zero measured issues in comparison. Practice single Appleton answer, Inspect tasting reference focus top183 and exact return to revealed card, Pause offers resume 1/1. Enlarged-text study result-bar overflow observed: result bar 247px client, 422px scroll; tasting label 422px and native select 420px client, library stage 271px client vs434px scroll. Study panel itself fit 245px. Root cause auto minimum intrinsic option width and non-shrinking flex label, not the answer. Cycle166 bounds label and select, retains 44px height and measures label explicitly.

Targeted layout test red→green (25/25 layout checks); full 512/512 passed and deployed. No native phone, VoiceOver or touch claims.


## Deployed cycle 165 · exact independent reference practice
23 additional reference profiles can now be studied, 10/10/3 unique cards in synthetic full pass. Separate selection checkpoint and source fingerprint; no answer/source text stored, no Recent or permanent storage change. Synthetic exact profile detour focus and return, primary and additional pause/reload, all 23 once. Three target tests green. Physical iPhone/VoiceOver unverified.

## Deployed cycle 164 · counted corpus recovery
Synthetic chicory in Spirit/Rum: 0 primary, 1 independent Appleton. Yuzu in Cocktail: 0 independent, 2 primary. One explicit alternate action preserves query and all other restrictions; obsolete action after changed query cannot switch. Target tests green.

## Deployed cycle 163 · discover scoped independent tasting words
23 independently sourced profiles become explicitly searchable via existing tasting selector. Report actual word beginnings and exact source stage/date, not provider/date metadata. Synthetic 540 broad plus all four primary stages, varied query/dish/flavor/favorites/family filters and Best match ranking unchanged compared to 162. Alternative counts and exact card detour/return tested, no new flavor claims.

## Deployed cycle 162 · navigation
Observed additional comparison evidence 3210px below overview at 320×568/200%. One optional jump when either exact reference exists, reciprocal return focus; existing rows/selection unchanged. Two targeted tests green; actual after verified; see above.

## Deployed cycle 161 · additional source context
18→23 independent exact references, 5 profiles with new aroma/palate/finish context (Appleton body gap specifically addressed). Source/date/variant guards and comparison(primary notes intact) tests red→green. No change to either catalog JSON or existing flavor counts. Actual baseline Beefeater→Sipsmith at 320×568/200%: additional reference section y3647, overview y437, Body y1902 (no shortcut).


PR61 rounds 158–160 merged main 4cb12ecbbecacd1c8cc650a10b4dee220df7fd91, exact tree d6bdb1094b011704996e20d11098856fa92fb27f, runtime 416a119b9a2893a349960e17; 500/500 full tests, CI 51732236976 Node22/24, Pages 51732457820 all success; 15 live assets exact. PR60 rounds153–157 also deployed, 495/495.

Live PR61 verification: 320×568 desktop CSS viewport at 200% root text. All nine global options showed expected counts (71 Sweet notes, 22 Dry impressions); Ribeye scope 32 profiles, 7 sweet and 3 dry exact matches, unchanged prospective option counts through selection. All dry matches cited exact finish wording; sweet cited palate/finish. One selection-level notice with aria-describedby, hidden after clearing (return to 32). Measured zero layout issues and zero effective short targets. No physical phone, touch, VoiceOver or measured sugar claim.


## Deployed cycle 160 · concise sensory filter scope

Candidate 158 repeated its sugar-content caveat on each visible matching card (up to 42 initially). Moved the same qualification to one accessible selection-level notice beside result filters, linked from the native select; each card retains exact source stage and reference/expectation scope. Synthetic multi-card results contain one notice, no repeated caveat, preserved evidence and keyboard focus; hides when ordinary filters selected. Targeted tests green; full 500/500 passed, deployed and verified.

## Deployed cycle 159 · prospective flavor facet counts

All nine flavor/texture options now predict counts under the current selection, excluding only the active flavor filter. Empty options display zero rather than inviting a blind selection. Counts share the existing single scan; other family/category/dish/strength/section/tasting-stage and supplemental eligibility maps unchanged. Targeted tests compare each option against an independent actual filter invocation under six mixed scopes including private Saved, source field, tasting stage and strength; exact UI option values, focus and dish route preserved. Full 499/499 passed. Synthetic benchmark 200 iterations each variant after 100 warmups, three mixed selections: median 0.576→0.690 ms, p90 1.197→1.353 ms; one additional prospective count map. Not real-device performance.

## Deployed cycle 158 · explicit sweet and dry sensory filters

Existing flavor facets: seven categories, no direct documented sweet/dry impression lookup. Candidate adds Sweet notes (71 profiles) and Dry impressions (22), based on exact positive palate/body/finish wording, not aroma, ingredient names, category or sugar content; conditional/expected notes retain their existing scope. Exhaustive one-off review of matched exact source lines excluded dry wood/barley, dry shake, both unknown sweetness and source-not-established dry finish. Original counts 143/227/86/26/196/105/61 unchanged; all 359 default related rankings and explanation strings exactly identical before/after. Targeted tests red→green; full 497/497 passed; deployed and verified.

## Cycle 157 · service-brief independent reference access

Actual release152 320×568/200% Campari: service brief top133px/height1540px, independent tasting note y2735 (2602px below service top), no quick service control. Candidate adds one conditional exact note jump under unchanged palate-first brief for all 18 reviewed references, and exact return to source button. No repeated notes or profile route changes, no shortcut on unreviewed profiles. Targeted DOM test red→green; full 495/495 passed, actual after pending.

## Cycle 156 · comparison-only dish candidates

Extension of cycle154: changing the independent comparison dish (rather than the library dish) previously left the candidate scope tied to the library. Now the available candidate label/count follows the exact comparison dish, an already enabled scope follows explicit changes, while default stays unfiltered. Synthetic Maker's Mark no library dish → cornbread → chicken and waffles; zero/nonzero candidates, same second drink, select focus, route and storage; explicit scope restored on nested profile return, clearing reverts to ordinary candidate lookup. Targeted green; full 494/494 passed; publication pending.

## Cycle 155 · independently dated gin textures

Five existing gin profiles with primary body not separately established now have separately scoped exact sample texture/finish references; 18 independent review profiles vs 13. Date label includes each sample strength; market-specific Beefeater 47% does not change label-needed strength, Sipsmith 41.6% separate. Individual check date Dec25, old entries keep Dec24. Two target tests red→green including source identity and actual DOM comparison primary body/strength untouched; full 493/493 passed; publication pending.

## Cycle 154 · exact dish comparison candidates

Before: from the selected Cajun Ribeye profile, default Compare showed 6 generally related red wine references, requiring manual searches to select another exact dish match. Candidate adds an explicit comparison-only Dish matches option (31 eligible other canonical profiles for Boneshaker + Ribeye), paginated 8 at a time and searchable by identity. Ordinary all-catalog search remains one switch away; route, selected comparison, dish, stored data unchanged. DOM verifies pagination, Verdita 0 in scoped search / 1 ordinary, exact Peat Monster, restored Back scope/query, late food recovery and composition guard. No inferred matching or strength. Full 491/491 passed, publication pending.

## Cycle 153 · direct pairing comparison navigation

Actual 320×568/200% Cajun Ribeye workflow: 32 reviewed candidate profiles, 30 eligible pairing practice cards, five reviewed examples, no measured overflow or short targets. Comparing Boneshaker to Compass Box Peat Monster produced a 6868px comparison output and dish control y3499 (search y39). Candidate adds reciprocal jump from comparison heading to exact selected-dish pairing heading, and Back to comparison top, no changes to row order, comparison, route or user storage. Three tests including unavailable menu and no-evidence case; full 488/488 passed. Actual after release157: Cajun Ribeye scope8 of31; Verdita0 scoped/1 all; direct pairing row top124, correct heading and reciprocal focus; comparison-only Burger19, search result empty but selected comparison remains. Beefeater direct independent note y133, return exact Service button, no measured overrun/short controls.

## Cycle 152 · practice action reading order

Actual live Strain card at 320×568/200% after optional expansion: 12 examples, answer height6503px, Next top5156px below current viewport top. This makes the normal answer-feedback workflow require navigating past supplemental reference content. Candidate moves the existing single Next/Review again later action group immediately after revealed meaning/scope and before optional sources/examples, with the same checkpoint logic; unrevealed actions and other modes remain unchanged. Targeted DOM order/unique controls, expanded state, marking a card and named product Finish tested. Full 485/485 passed; actual release152 at 320×568/200% expanded 12: Next y=-430 vs prior +5156, first example y=312; one Next control, no measured overflow or short targets. Answer height6706 includes action group. Initial full attempt hit the Node test-worker 2GB heap limit during the large app-service file, not an assertion failure. Moved 10 intact source-practice tests into a separate test file (all 10 pass independently); full rerun 485/485 passed; no tests removed or weakened.


## Cycle 151 · agave reference samples

Five existing exact agave profiles gain independent dated texture/finish references (13 vs 8 total independent review profiles), with no primary record, body/strength filter, tasting-study or pairing changes. Five identity and sample scopes verified against source; DOM comparison between two Don Fulano samples asserts distinct date/source and unchanged primary body/strength row order. Targeted tests green, full 484/484 passed; publication pending.

## Cycle 150 · readable practice example layout

Observed release145 actual desktop Chrome fixture, 320×568. DePeache Dirty Dump example group 217px wide, grid 50+159px; original heading and ice line both only 50px, build line159px. At 100% group height263; at 200% group height1014px with heading298px and ice line595px. No horizontal overflow reported, but practical reading severely fragmented. Candidate uses a single 217px column for heading and each original line/action, relative gap and no paragraph margin; unrelated tasting tag grid untouched. Added content-free geometry probe (group/child widths, heights, tag kinds, font sizes, grid), no example text or IDs. Two target tests pass; full 482/482 passed; actual after worker update 320×568: single217px column, group263→161px at100%, 1014→520px at200%; root32, all children217px, no measured overflow or short targets. DePeache ice exact source/return, Pimp Yuzu and supplemental-only Borghetti note returns confirmed. Strain 3→12→3 and fourth Grasshopper exact line/return live; expansion at200% answer height6503px and Next top5156px beyond viewport after expansion.

## Cycle 149 · optional complete recorded practice examples

Six technique cards contain 37 recipe-example associations, previously displayed only the first 18; 19 were unreachable from their revealed cards. Candidate preserves three by default, optional one-tap Show all (maximum current card 12). Strain synthetic test 3→12, exact fourth recipe/source line direct detour and return, collapse 12→3, no persistent app data and explicit expansion recovered from same-tab checkpoint after reload. Advancing resets the flag. Full 480/480 passed; live layout pending.

## Cycles 147–148 · named product and general ingredient practice notes

Before: named product (19 cards) and general ingredient (5 cards) examples were plain recipe headings and source lines. Candidate: one exact example heading action opens the corresponding existing product/general ingredient note; original lines and definition copied nowhere else. Synthetic menu-only Endless Bloody Mary, source-backed Fortunate Son, general Yuzu in Pimp Chalice and 3-recipe supplemental-only Borghetti selection (0 normal catalog results) all focus exact note and restore matching example, including a nested note-to-note detour. Stale/modified target rejected; no additional study checkpoint fields, profile records, recipe content or Recent history. Full 479/479 passed; browser pending.

## Cycle 146 · technique practice source inspection

Before: revealed technique source excerpts were noninteractive, requiring pause, manual recipe search, disclosure and line lookup. Candidate: 45 exact source field lines across 22 original sheets are eligible as visible example actions (up to 3 profiles per card, as before). One activation opens the exact line in the full original training section; Back returns to the original revealed source button, same checkpoint and route. Synthetic DePeache Mode build and ice targets separately verified, with unchanged Recent, invalid target and pending-search rejection, plus safe return when Saved selection disappears. No actual usability timing or physical-device claim. Full 476/476 passed, 44 release hashes and both identical beverage catalogs verified. Publication pending.

## Cycles 143–145 (deployed)

Technique vocabulary7→11; profiles17→22, term associations26→44, exact evidence lines27→45; ingredient+technique practice12→16, 10+6 unique cards through existing recall workflow. All historical term counts checked as a subset. 18 added exact source matches, no positive match for NOT Strained or ambiguous Full Build. 45 term evidence lines now actionable direct to original field/line; same dirty-dump term on build/ice remains distinct. No change to 237 source lines or house directions. First full 471/472 source-field selector collision, corrected without weakening tests. Cycle145 synthetic old 12-card checkpoint retains active 3rd revealed card, exact cards/revisit and remaining2, appends only four eligible new terms; narrower and already-current mismatches do not resume. Targeted old and new tests passed; full 473/473 and 44 hashes verified. 15 live paths exact. Actual after worker update: Dirty Dump source buttons focus both exact original build and ice lines separately; training remains open, 320×568/200% root32 and training text32, zero measured overflow/short controls. Pimp Chalice technique terms 3 (Dry shake, Wet shake, Strain); cocktail collection offers 16 terms. Legacy checkpoint migration verified synthetically only.


## Cycles 140–142

Five new source-specific observations across five existing spirits, now 8 independent reference profiles. No new catalog IDs/primary taste, strength, pairing or study changes. In pair comparison, before no independent source context; candidate shows one or both exact dated reference(s) below primary taste/strength, preserves primary row order and explicit missing-evidence state, zero duplicate notes in unrelated pair. Santa Teresa full reviewed title 0→1 canonical first in ordinary/compare search, no coffee-cask mapping. Full470/470, 15 exact live paths. Actual Santa Teresa 0→1 canonical after worker update, BTI March2026 scoped source visible. Actual Campari/Amaro comparison primary row order unchanged and independent source labels/links distinct; 320×568/200% grid243px single, no measured overflow/short targets.


## Cycles 138–139

Actual baseline case-only tabs 6+2; candidate one facet 8, both legacy routes same selection, exact result/filtered counts and Back/focus verified synthetically. Relative text sizes preserve default measured values (family15/count12, category13/count12, breadcrumb13, stage46/summary13). Category grid uses at least 6.5rem when room permits and at most two columns. Actual live 320×568 one category 8, family15→30/count12→24, category13→26/count12→24, title46→92, summary/crumb13→26, category104.5×2→217px×1; no measured horizontal overflow/short targets at 320/390. 466/466, 15 live assets exact. No physical device or staff behavior measurement.


## Next navigation baseline (actual release135)

Whiskey category shows two case-only tabs: American whiskey 6 and American Whiskey 2; dataset normalization confirms exactly one duplicate category label within a family. Target union 8 without changing source category wording. Actual 320×568 CSS root16→32: family names15→15 and counts12→12; category names13→13 and counts12→12; breadcrumb13→13; stage kicker12→12, title46→46, summary13→13; category button width105px at both scales. No observed horizontal overflow/effective short targets, but text does not honor enlargement. Candidate work next session; no physical device claim.


## Cycle 137

Three exact alternate-name queries (Cuarenta Y Tres, its liqueur form, Saint Germain) baseline zero ordinary/comparison matches; candidate 3/3 canonical first, exact independent-review label and zero original-training field matches. Full local 462/462 and Node22/24 CI. Actual Cuarenta Y Tres 0→1 after update; Saint Germain 1 canonical, exact independent-review labels. No real user time measured.


## Cycle 136

Three added independent tasting reference sections (two dated samples and one publication-update date only) supply nine attributed stage/texture/finish lines. Zero new catalog IDs, changes to audited catalog tasting, recipes, pairing links, strength, search filters or study answers. Exact identity guarding and three profile DOM tests pass; full local suite 461/461, final 462/462. Actual after worker reopening all three source/date-scoped notes and correct review links visible in existing Tasting section; Licor 43/Nonino sampled 320×568 root32 had zero measured overflow/effective short targets.


## Cycles 132–135

Actual release128 baseline 320×568 root16→32: Pimp Chalice title28→28px, preview16→16, category/family/meta/ABV12→12, search excerpt13→13, pairing14→14, ABV qualifier11→11. Candidate equivalent rem values and relative footer capacity, no normal-size font increase. Actual after release135 at 320×568 root16→32: title28→56, preview16→32, family/category/meta/ABV12→24, context & excerpt13→26, pairing14→28, qualifier11→22; footer row→column, zero measured horizontal overflow/short targets at 200%. Compact normal title21px and preview16px, clipped52.8px/79px scroll; enlarged title42px and preview32px, full316.8px/317px scroll, footer row→column, zero measured issues/effective short targets; restored comfortable mode. Baseline 17 source-mapped library references in 14 original sheets require scanning a separate list; candidate 17 directly on original lines, duplicate list removed. Baseline 21 ingredient-only original ingredient lines cannot open their particular note directly; candidate 21 exact direct links plus existing one presentation link. All 22 original-note associations now have a reciprocal field-scoped return to the exact source line. 38 newly inline source links and 22 return links, zero new products or recipe data. Exact original text including source typos preserved; user time not measured. Initial full suite 458/459 exposed grouped disclosure ordering regression; moved the existing grouped action above the exact lines, retaining its first focus/activation and all new exact links. Four targeted old/new tests passed; full recheck 459/459. Exhaustive one-off synthetic DOM check: all 25 sheets, 237 exact source lines, 17 canonical links, 22 note jumps, 22 original-line returns. Actual 320/200 p27 exact link 203×112.375 at 32px, opens Gray Whale, Previous restores line; 390/200 p2 Hoodoo note and exact source return correctly focus both destinations. Both measured zero overflow/short targets; actual native device not tested.


## Cycles 129–131

Baseline 450/450. Nineteen tested source-spelling queries initially failed to rank their intended canonical profile first (most returned no result; Grey Whale Gin returned Pimp Chalice; Fernet Mentha returned Hooo Lawd; Corazon Silver returned Snake Oil Saloon). Candidate 19/19 first in both broad Best match and comparison identity lookup, no new catalog records. Exact spelling excerpt distinguishes source; historical training ingredients still find the same exact original sheets, not canonical products. Synthetic UI verified canonical Grey Whale search, open/return and original ingredient field. Full 455/455. Actual live baseline 320×568 Chrome: “Grey Whale Gin” results only Pimp Chalice; after worker update/reopen, canonical Gray Whale Gin first plus Pimp Chalice; original p27 label. Fortunare Son baseline 0→1 and menu label; Liquor 43 baseline 0→1 with menu/original p16 label. No real-user speed measurement.


## Cycle 128 baseline

Actual root16→32 at width320: search field16→32 (already relative), Refine13→13, native dish/flavor/sort16→16, filter labels13→13, switch row14→14, all fixed before change. Candidate converts to matching relative value, allows stage wrapping, preserves existing labels and native select text-overflow behavior. 450/450 full local checks. Actual 320×568 after worker update: root16→32, Refine13→26, native dish/flavor/sort16→32, filter labels13→26, switch rows14→28; native select height44→64. Zero measured horizontal overflow; five raw 34px title rectangles with existing whole-card pseudo-button area (not measured by probe). Five native checkboxes were label-covered. CSS simulation only.

## Cycle 127 candidate

One existing canonical Gray Whale profile receives a second, explicitly attributed official producer reference and six named botanicals in its existing source disclosure; zero new catalog records, duplicate notes or ingredient-card associations. Existing independent notes preserved byte-identically in catalog. Two targeted red-to-green groups; full 449/449.

## Cycles 124–126 baseline and candidate

Actual v4 trace at 320×568: ordinary card first frame after click (86ms later) layer class open, non-inert, computed visibility hidden, active card; visible at next timeout then source loses focus to BODY, no modal focusin by 400ms. Exact note first frame 75ms after click similarly hidden; source loses focus while visibility hidden, then BODY and visible by later samples. Candidate removes transition of visibility on entering, preserves exit transition/opacity and exact note URL.
Actual root simulation 16→32px, 320×568: title 30→60px and service brief 15.2→30.4px correctly scale; tasting paragraph and training-list row both remain16px. At 200%, compare text 28px spread across 117.5px per column (243 total). At 390px title stays36px at both root sizes, comparison tracks145.5px each at 200%; reader 446→431px. Candidate rem conversion mathematically preserves defaults, and uses relative container width threshold ≤14rem, stack existing columns and visible existing labels. Actual after: modal first frame visible, focusin Close/ARTICLE and retained through 400ms, exact return restored. 320 root16→32 tasting and training text 16→32, service15.2→30.4, title30→60; compare body28 and one243px track with static drink label. At 390 title36→72 and one301px track at 200%; root16/320 retains 117.5px paired tracks. At root32 reader431px, profile/comparison/Refine and product recall zero measured overflow/effective undersized targets; study question48 and answer32. No WCAG compliance or real-device claims.

## Cycle 123 diagnostic baseline

Direct-page Chrome independent of the fixture: exact presentation result opened and scrolled to product note (scroll1242, visible, active BODY); ordinary Fortunate Son card opened with visible Close control but active BODY. This is a shared modal-opening focus issue, not established cause. Fixture v4 adds bounded safe focus event trace and root-font scale, plus actual computed reading text samples. W3C [Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) and [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) inform 200% and narrow 320px investigation, not a compliance claim; CSS root enlargement is not native Dynamic Type, real browser zoom, touch or assistive technology.

## Cycle 122 baseline

Actual 320×568 after cycle121 deployed: exact presentation note result opened and scrolled the visible Fortunate Son article to top118.45px; document active element remained BODY on two independent openings. Direct original garnish button 203×61.19 focused same article correctly. Bounded focus retries only when BODY still holds focus, exact profile/target remains current and connected, and profile isn't closing. Actual cycle122 postdeployment worker update/reopen at 320×568: target top118.45px, scroll2147, visible/open and non-inert; BODY still focused on retest despite synthetic-tested retries. No actual fix claimed; investigate loss after initial focus vs immediate rejection. README and NEXT_SESSION compacted from 55,528 and 187,519 bytes respectively with exact originals retained as separate historical documents. 442/442 full tests, 44 release hashes; measured document size is not application loading performance.

## Cycles 119–121

Ordinary comparison now shows the palate in its first comparison row (previously third for a cocktail, after recorded ingredients and aroma). Exactly 1 added named product note, 3 associations (2 original, 1 menu-only), leading to 19 distinct notes in 19 cocktails, 26 associations, 17 recorded lines, 22 original lines, 16 distinct original-training product cards. Original source field is explicit: Fortunate p15 glass/garnish vs Breakfast p22 ingredients; full producer-name search scoped to either field yields exactly one corresponding recipe reference/card and zero in ice. No actual user behavior measured.

## Cycles 116–118

Actual pre-change 320×568 desktop Chrome: product-practice raw short controls 3, of which 1 was an associated 191×44 label and 2 footer anchors measured 68.2×32 and 127.7×32. Refine raw 7, of which 5 label-covered checkboxes (191–215px wide, ≥44px high), 2 anchors; no viewport overflow. Candidate footer minimum 44px, checkbox glyph retains 17px width, fixture now keeps raw height metric and reports effective width/height targets separately. Exact source matching: Blanche Vol. 3/2 recorded grapefruit and cinnamon (2 identical lines each; differing Corazón wording excluded), Big Lebowski/Hooo Lawd shared one exact original ingredient and one exact method; N/A is unmarked; matching text in different fields unmarked. Actual 320×568 post-deployment practice raw 1, label-covered1, effective0; Refine raw5, label-covered5, effective0, all five labels ≥44px, footer links 68.2×44 and 127.7×44. Both tested original comparisons width243, zero overflow or short targets.

## Cycle 115

Full producer-name lookup now supports named product recall even with zero ordinary profiles; Borghetti 0 drink profiles, one practice card with three exact recipes. Irvine name two to one targeted cards; ordinary Endless selection remains two. 429/429 full tests, exact 44 hashes.


## Cycles 113–114

18 named ingredient-product practice cards, 15 when original training-only; selected Endless two, no duplicate cards across 10+8 batches. Actual 320×568 cycle112 menu block 309.3px and redundant visible labels (each three sections twice): candidate shows each once with descriptive accessible action and flexible wrapping. Actual cycle112 Irvine/Zing Zang buttons 107.9/200.8×56.9, exact Irvine focus, zero measured issues. 428/428 tests, 44 release hashes, no actual user knowledge/rate inferred.


## Cycles 110–112

38 menu memberships now offer exact full-section browse/return; 3 menu-only products increase distinct ingredient-only notes to 18 and associations to 23 across 16 cocktails; original 20 training associations unchanged. Fourteen exact recorded ingredient links reveal respective local note with one action, not another standalone profile. 425/425 verified checks and 44 release hashes; no real service behavior measured.


## Cycle 109

Actual 320×568 desktop Chrome: comparison warning menu link 47.6×17 and source-history venue menu link 189.1×20. Candidate CSS sets scoped 44px minimum and wrapped width; original source row padding 14→4px to preserve density. 418/418 full checks. Actual postdeployment dimensions pending.


## Cycles 107–108

Six new source-scoped menu-section filters, 30 distinct cocktail profiles and 38 source affiliations, with exact prospective result counts. Intersection verification across 11 heterogeneous selections included family, query, menu status, strength, dish, tasting and Saved restrictions; profile return and clear preserve collection context. 417/417 full checks, 44 assets, no changed catalog data or claimed real behavior.


## Cycles 105–106

20 supplemental recipe lookup buttons and 12 reciprocal links carry explicit menu status and accessible names, listed first. Direct Blanche version comparison takes one action from Service brief versus opening Compare, typing, selecting, expanding original builds (four logical actions; synthetic UI path, not measured staff behavior). Targeted regression restored manual comparison defaults and full gate 411/411; actual device use remains unverified.


## Cycle 104

15 ingredient-only notes (+1), 20 original recipe associations (+2), 14 cocktails (+2), 11 separate recorded lines (+2); 12 reciprocal note links (+2). Two exact full producer name searches reach both recipe versions; generic tequila/reposado searches do not yield named notes. 409/409 full checks, 44 asset hashes. No user behavior measured.


## December 23 cycle 10: filtering and stable card rendering

Baseline: `793009a407396f3096902736e7805402f9fb0180`. Compared against the tested cycle-10 working tree using the same catalog (359 visible profiles), Node 24 and jsdom, no network. Seven warmed samples per scenario. The script instruments a temporary in-memory copy of the app and counts actual filter calls/source partition calculations and direct card-deck child-list mutations. Raw samples: [audits/performance-2026-12-23.json](audits/performance-2026-12-23.json).

| Scenario/metric | Baseline median | Cycle 10 median |
|---|---:|---:|
| 13 category/sort/dish changes: filter and sort calls | 52 | 13 |
| Filter/sort compute time (all 13 actions) | 10.19 ms | 2.58 ms |
| Repeated study source partitions | 2,211 | 0 |
| Direct card-deck mutations | 13 | 12 |
| Aggregate jsdom interaction time | 668.39 ms | 458.35 ms |
| 10 density/Saved cross-tab updates: filter and sort calls | 40 | 10 |
| Repeated study source partitions | 3,100 | 0 |
| Direct card-deck mutations | 10 | 0 |
| Aggregate jsdom interaction time | 415.17 ms | 130.67 ms |

Timings varied across separate runs; an earlier changed-selection series was slower after the first optimization. The deterministic operation and mutation counts are stronger evidence than a wall-clock speed estimate. These are synthetic desktop DOM timings, not material user timing, physical iPhone performance, browser paint or clinical outcomes. No claim of equal gains on a phone.

Reproduce: `node scripts/benchmark-library.mjs --ref 793009a407396f3096902736e7805402f9fb0180` and `node scripts/benchmark-library.mjs` from the current checkout. The recorded cases include ordinary category/sort/dish changes and updates that need not reconstruct cards; no actual private saved items.

Other verified workflow measurements: dish selection render corrected 349 previously unrelated previews (696/696 relationships checked in simulated DOM); source panel shows 486 latest rows before 797 historical rows across the catalog, with all 1,283 preserved. Study rounds contain up to ten distinct cards; no score or persistent study history. Native device/VoiceOver/offline install and actual usage remain unmeasured.

### Strength reference clarity (cycle 12)

Verified exact counts on the normalized 359-profile catalog: 223 numeric product references, 11 menu-designated non-alcoholic records (9 numeric zeros, 2 mocktails without numeric values), 125 unestablished strengths. Thus 232 valid numeric records and 127 unranked records. Previously the card/header amount had no adjacent evidence-scope label and the result summary did not distinguish these counts; after this cycle all card/header render paths use the explicit evidence-scope label, and the three filter sets are mutually exclusive and exhaustive (tested). These are deterministic software/catalog checks, not measured comprehension, native layout, or consumption advice.

### Training build accessibility (cycle 13)

25/25 individually mapped existing training pages now have readable ingredients, build, ice and presentation sections in the profile (previously 0/25 text builds; all required an external PDF view for those details). All 237/237 transcribed lines matched normalized text in their exact source PDF via local Poppler, including left-column line wraps; this is a source-text check, not a visual check. The chapter requires one tap after opening a mapped profile, and no separate request for the text because the previously precached build-sheets module contains it. The original remains linked for verification. No measured service speed, physical-device offline, or current house recipe claim.

### Coherent release cache (cycle 14)

18 unique exact-byte hashes cover the required runtime set and optional food menu. In the synthetic VM reproduction, previously a valid changed script replaced the known-good script after one fetch; the new worker returns the validated cached bytes on the second request with no additional fetch, rejects a cache miss served a different valid release and recovers when matching bytes become available. An install with a valid but wrong catalog module previously succeeded; now it rejects. An upgrade with active clients previously called skipWaiting; now it does not. These are simulated lifecycle/cache checks, not real browser update measurements. Initial uncontrolled fetches, optional unpinned PDFs/photos and native iPhone behaviour remain limitations.

### Original training PDFs across releases (cycle 15)

Exact manifest coverage 18 → 43 unique assets: 25 mapped PDF originals added on demand, no extra required install downloads. In synthetic cache activation, the matching whole PDF previously was lost on cleanup (0 retained); the new implementation migrated 1/1 matching available fixture and rejected two wrong/incomplete fixtures plus unrelated files. A first range request then multiple online/offline range/full reads required just one complete PDF network transfer in the VM test, and a failed migration write preserved the exact older copy for offline recovery. These are reproducible VM assertions, not native viewer performance or device-retention claims.

### Training build recall (cycle 16)

25/25 mapped training pages now eligible for optional source-specific recall, versus 0/25 before this feature. Each simulated round draws at most ten distinct profiles; tests verify every revealed PDF corresponds to its own profile, absent pages excluded, and the card answer is hidden before reveal. Current filters and private Saved group membership constrain the pool. Existing tasting study remains separate and no history/score added. This is feature and interaction coverage, not measured retention or service performance.

### Exact training-source discovery (cycle 17)

Actual catalog deterministic queries: black tape, candle reviver, green tape, smoke skull and baby beignet each returned 0 ordinary profiles and now return exactly 1 correct original sheet in training mode. Whipped cream ordinary 4, source-only 3; coconut cream ordinary 2, source-only 0. Training-only browse 25 distinct mapped profiles (no invented matches). Source preview updates with query even when card IDs are unchanged, and source opens directly rather than requiring an additional chapter tap. Measured software interactions only, not real-service timing or improvement in user comprehension.

### Food lookup and pairing coverage (cycle 18)

Verified on the exact current catalog: 696 reviewed drink/dish relationships, 41 active dishes, 19 suggestions for Deviled Eggs, 4 for Crabcake Benedict, 1 for Gumbo Ya Ya, 163 for Brick Oven Roasted Chicken. Before the optional lookup, users browsed a 41-dish select; now recorded name/components/service queries “brunch crab” and “caviar” each reduce candidates to one, “coffee ice cream” to two and “bourbon jus” to four, with query-specific source text and coverage. Existing menu status and original pairing reasons unchanged. 751/820 unordered dish pairs have no shared reviewed drink, so no multi-dish compatibility assertion. These are deterministic catalog counts and synthetic workflow checks, not measured service outcomes.

### Diverse reviewed food examples (cycle 19)

Actual roast-chicken: 163 distinct paired profiles; 102 distinct explanation strings, including two repeated reasons (25 and 11 occurrences). New optional starting set has five distinct eligible profiles, five service styles and five distinct source reasons, without altering the 163-match list. The whiskey-only selection returns five different category examples; mixed-category redfish never returns more than two same-category examples. Tests assert exact pair identity, deterministic order independent of input order, dialog return and no reveal during study. These are software/content counts, not taste testing, real service time or proof of pairing superiority.

### Targeted pairing coverage (cycle 20)

Five previously single-suggestion dishes now have 3 each (BBQ Shrimp, Caesar Salad, Cajun Crab Hushpuppies, Salmon Tartare, Cajun Carbonara). Active canonical pairings 696 → 706; original relationships preserved 696/696 against the precise historical drink ledger. Single-suggestion dishes 10 → 5. New editorial evidence rows 10/10 with exact drink and dish references, no tested compatibility claims. This is catalog coverage, not proof of taste preference, venue stock, or service outcomes.

## Cycle 21 · search context (2026-12-23)

Deterministic search comparison on the same 359 distinct active records, no human timings or native-device observations. "Direct" here means every query token occurs somewhere in identity, ingredients, tasting text or profile descriptor fields, not confirmation of a recipe or a positive flavor claim.

| Query | Results before/after | Direct matches in first five before/after | First result before/after |
|---|---:|---:|---|
| maple | 68 / 68 | 1 / 5 | Widow Jane Decadence / same |
| coffee | 36 / 36 | 1 / 5 | Espresso Old Fashioned / same |
| coconut cream | 2 / 2 | 1 / 1 | Appleton Estate 12 Year Old Rare Casks / The Big Lebowski |
| vanilla | 164 / 164 | 5 / 5 | Licor 43 Original / same |
| orange | 60 / 60 | 5 / 5 | Aperol / same |

The broad index is unchanged. New labels expose match context; no claim of measured service accuracy, recall or iPhone layout.

## Cycle 22 · remaining sparse dish coverage (2026-12-23)

Five remaining one-suggestion dishes each have three (biscuits, gumbo, étouffée, jambalaya, Holy Sunday). Canonical links 706→716, previous 706 exact; all 41 active dishes have at least two, singleton dishes 5→0 (10→0 over both waves). Each newly covered group has a menu non-alcoholic alternative. All ten added links have separately scoped evidence; no claim of tasted compatibility or confirmed service inventory. Five food records updated, others exact. Catalog counts are deterministic, not user outcome metrics.

## Cycle 23 · dish pairing practice (2026-12-23)

New optional study mode: 0→41 active dishes with at least one eligible source-qualified pairing card, 629 of 716 canonical links eligible under current rules (87 excluded). Roast chicken 151/163, jambalaya 3/3, étouffée 2/3. Round caps at ten distinct profiles; selected dish and current filters remain in force; 0 persistent study writes by design and regression test. Counts are deterministic catalog evaluations, not demonstrated user knowledge, training efficacy or mobile timing.

## Cycle 24 · bookmark recovery (2026-12-23)

Four reproduced synthetic regression scenarios resolved: failed edits + cross-tab update + explicit retry; stale view write before cross-tab event; unreadable/corrupt raw storage; failed backup import + cross-tab refresh. One pure snapshot test covers absent versus invalid/unreadable storage. Pending add/remove intents survive session refresh from another tab and verified retry persists known edits while retaining unknown stored IDs. No atomic concurrent-writer guarantee or actual-device failure rate measured. No new backup schema or catalog data changes.

## Cycle 25 · group storage recovery (2026-12-23)

Four synthetic regressions fixed: stale group write retaining remote/unknown memberships; denied or corrupt read with retry preserving original; 24-group remote capacity conflict resolved by removal of pending 25th group; failed grouped backup restore merged and retried. Two pure tests distinguish valid/invalid snapshot and validate final replay capacity. No real-device recovery or atomic simultaneous write guarantee. Prior bookmark retry integrated into one recovery control; private group names remain local.

## Cycle 26 · comparison continuity (2026-12-23)

Synthetic workflow: comparison result previously could not directly open the second profile (would leave the comparison and search again); now one contextual action opens it, one Back restores state. Verified restoration of exact result, entered name, disclosure, 540px modeled scroll position, and originating focus; cleared selection stays cleared, comparison writes no Saved data or URL parameters. Direct-link nested navigation returns to its origin and the Library button closes to browsing. Four new DOM tests exercise exact history and IME behavior; not measured human timing or native iPhone layout.

## Cycle 27 · persistent section navigation (2026-12-23)

Static DOM comparison: 0→1 persistent section navigators outside the scroll pane; 0→2 direct Service brief and Tasting profile destinations where applicable. From the middle/end of a profile, section jumping now needs two explicit actions (open chooser, choose destination), rather than returning to the top then choosing; no measured scroll time or native-phone performance. Two synthetic DOM regressions confirm all available target elements, focus, disclosure opening/closing, Escape, and unchanged URL/local storage. Existing links and profile data preserved.

## Cycle 28 · profile Undo and asynchronous share (2026-12-23)

Profile bookmark removal previously offered zero Undo actions; now one, within the dialog's tab order. Simulated restoration preserves 410px reading position, exact bookmark node and persisted membership; failure still preserves session intent and reports unavailable storage. Nested profile navigation retains notification identity and drink-specific removal context. Three initial scenarios reproduced failures; four final regressions exercise modal Undo, failed persistence and navigation, stale native share rejection and clipboard completion. No native share success-rate, real device or screen-reader outcome claimed.

## Cycle 29 · delayed menu recovery (2026-12-23)

Before: retry success replaced the whole profile, including comparison query/control and expanded dish evidence; after: original reading pane, comparison output and open-profile action identities retained, exact pairing card moved rather than reconstructed. Modeled 480px and 650px reading offsets, exact selected Jambalaya match and focused evidence summary preserved. Active library search keeps its focus and typed query; removed pending dish remains removed. Failed retry preserves pending bookmark Undo and reports failure persistently. Four new DOM tests; initial third scenario had a fixture timing error corrected by waiting for fetch invocation. No native viewport timing or scroll anchoring measurements.

## Cycle 30 · style guide (2026-12-23)

Five general educational topics map to seven existing category labels and 180 of 359 canonical profiles. One optional collapsed guide, no mandatory prompts or additional navigation dashboard. Two DOM tests demonstrate scoped visibility, unchanged filters/URL/storage and source links; one pure test verifies exact taxonomy mapping, category coverage and sources. Existing service-worker runtime-import coverage includes the new pinned module; 44 protected assets instead of 43. No user learning outcomes, real-device performance or venue stock assertions.

## Cycle 31 · service education coverage (2026-12-23)

Five to ten topics; seven to fifteen category labels; 180 to 266 canonical records have contextual general education (50.1%→74.1% of 359). All wine and beer category records now included. No new visible control beyond the previously optional guide. Two DOM regressions verify wine scope and beer/spirit category switches; expanded pure mapping test retains initial coverage. No measured learning gain, current stock, or actual serving claims.

## Cycle 32 · category style recall (2026-12-23)

35 distinct authored question/answer pairs mapped one-to-one to the 10 existing style guides, covering every guide point without duplicating answers. Category-scoped pools; e.g. bourbon/rye three, Whiskey All caps the sampled round at ten. Three synthetic DOM tests confirm reveal/skip/finish, no pre-reveal answers, exact source links/date, URL/storage invariance, search independence, category-change exit and focus restoration. One pure mapping test checks all 35 question IDs and unique prompts. No measured recall or service accuracy improvement.

## Cycle 33 · flavor and texture lookup evidence (2026-12-23)

Measured actual canonical catalog before and after: Citrus 143→143; Fruit 226→224; Herbal 86→86; Smoke 26→26; Spice 200→200; Roast 97→105; Creamy 17→61. Reviewed all 52 added profile-filter relationships against exact recorded fields; two removed Fruit matches contained explicit unnamed/unidentified fruit disclaimers. All current indexed notes are exact existing aroma/palate/body/finish strings. Card previously showed zero exact filter-specific notes; now up to two, with source-field labels and original conditional scope. Synthetic DOM verifies same-ID cache refresh and conditional cocktail result. No invented texture or measured sensory claims.

## Cycle 34 · direct search and widening (2026-12-23)

Interaction inspection: a header search previously had no explicit result jump (manual scrolling required); now one magnifier or Search/Enter action focuses and scrolls the result count, without automatic jumps while typing. In a synthetic Whiskey + Saved + High confidence + Smoke + original-training-sheet query, widening while preserving the query previously required changing the scope and removing three filters individually (four actions, excluding any scrolling); the new action does so in one action, retaining the training corpus and sort. Verified both empty and nonempty results, a pending debounced query, IME submission, and leaving practice via the actual submit button without local storage changes. No physical keyboard, mobile Safari keyboard or actual user timing measurement.

## Cycle 35 · fast search interaction consistency (2026-12-23)

Five initially failing synthetic scenarios now pass: outdated open, outdated bookmark, still-matching open with correct background selection, Discover on newly empty selection, and family navigation Back retaining typed query. Sixth test covers obsolete dish-example selection. In the explicit Cocktail-to-Grinch scenario, stale background count 34 became the correct 1 before opening; stale bookmark writes 1→0 and stale profile opens 1→0. With a pending Discover action the refreshed results are reused rather than performing a second filter. These are deterministic DOM event sequences, not measured tap speed or physical-device error rates.

## Cycle 36 · whiskey label literacy (2026-12-23)

Bourbon/Rye guide 3→8 sourced points; total exact recall prompts 35→40. In the existing 120 canonical bourbon/rye profiles, 48 (40%) have one or more explicit matching stored name terms, 54 point relationships: bond 8, barrel/entry proof 5, age 21, single barrel/small batch 20. Before: zero contextual label-definition sections; after: one optional section with only matching points on those 48 profiles. No extra section on other profiles. All 10 guide topics and 266 category-covered canonical records retained. Synthetic tests validate exact name match, point-specific source lists, all eight unique guide practice answers, chapter focus and Back disclosure. No actual learning outcome, label inspection, current stock or physical-device claim.

## Cycle 37 · source-separated recipe references (2026-12-23)

Six selected profiles now present two distinct source panels rather than one combined service caveat: two differences, three specificity distinctions, one explicit menu warning. Each carries the menu link and page-specific original PDF link; no change to the 25 training sheet transcriptions (237/237 lines verified with Poppler). The same menu context is outside original ingredient fields in training and recall. Four synthetic DOM/data tests verify exact references, recipe-version separation, menu warning and absence of unsupported generalizations; no actual recipe verification, allergy screening, serving or mobile-time measurement.

## Cycle 38 · field-focused training lookup (2026-12-23)

Measured current 25 original training pages. Broad training search → explicit field result counts: mint 3 → ingredient 0 / presentation 3; lemon 8 → ingredient 7 / presentation 5; shake 17 → build 11 / ice-method 5 / presentation 1; ice 16 → ingredient 0 / build 6 (word-prefix match excludes juice); orange 8 → ingredient 4 / presentation 5; pellet 4 → build 4 / ice-method 4, with distinct exact preview lines even though profile IDs are unchanged. No changed broad-search matches. In selected field, terms cannot combine text from separate fields or names; partial words are supported from token starts. Before: one broad training mode, manual scanning of mixed fields; now one explicit selector, exact field lines in results, one opening action reaches relevant source section. Five new pure/DOM/route regressions, no measured real user timing.

## Cycle 39 · filter-aware navigation counts (2026-12-23)

Actual catalog, 359 canonical profiles. Training presentation search "mint": before, family badges showed All 359 / Cocktail 34 / Whiskey 172 / Wine 36 despite only three results; after, 3 / 3 / 0 / 0. Switching to Ingredients gives zero in every family. A synthetic private-group test proves dormant membership is not counted, and cross-tab Saved changes update the same controls. Five catalog states compare every family and applicable category's predicted count to the actual independently filtered result; current result IDs are unchanged. Counts share the same eligibility pass and existing one-sort-per-render architecture; no new full filter calls and no control replacement for count/selection changes within the same family. More entries can need predicate checks when a family is selected; no measured native speed improvement or physical phone layout claim.

## Cycle 40 · recent-history reliability (2026-12-23)

Four reproduced failures: stale-tab open dropped two newer/unknown stored IDs (old 2 vs expected 4 after a view); a clear removed focus from the results path and its Undo would replace subsequent visits; rejected write left zero visible profiles vs one still stored; opening with malformed history replaced the original bytes. Final tests retain all four expected IDs, restore focus to result count, merge three known and one unknown IDs in newest-first order after Undo, retain the one stored profile and explicit retry on failed clear, and preserve malformed bytes. Two additional regressions cover session-only view recovery versus an external clear and strict snapshot/alias handling. Existing 24-entry list cap, v1 Saved backup and history locality retained. These are deterministic synthetic storage/DOM checks, not native multi-device synchronization or guaranteed atomic simultaneous browser edits.

## Cycle 41 · context-preserving empty states (2026-12-23)

Four reproduced synthetic scenarios: training Ingredients + mint under Wine showed zero and the generic clear returned 359 ordinary profiles; now one recovery tap shows all 25 original sheets while preserving field and sort. A two-item private group with one supplied sheet restores exactly that one sheet, not all Saved; a seasonal-only group with no sheet offers the single eligible sheet outside that group (still Saved); a dormant group with one other saved profile offers exactly that one; zero Saved with training active offers 25 training sheets, not 359 drinks. Counts are independently verified against relaxed catalog filtering in four scenarios and computed with existing navigation/eligibility pass, not a second filter pass. Existing global Refine Clear filters remains unchanged, ordinary empty-state clear now focuses results. No measured user time, physical browser accessibility or venue inventory outcome.

## Cycle 42 · focused study review (2026-12-23)

Synthetic actual-catalog study paths: four original training pages matching build-field "pellet," two set aside (one skipped, one explicitly marked after reveal), then one counted action repeats exactly those two instead of starting a new random round over the four eligible pages. In the eight-prompt Bourbon guide, one skipped prompt creates an exact one-card revisit (8→1 card), with all evidence preserved and guide restored on exit. One audited tasting and one dish pairing card also repeat unchanged on request; the next pass hides the prior answer and has no third pass if no cards are set aside. All four modes use common action markup; existing 44px minimum controls/wrapping applies. Four new DOM regressions initially red; include pending changed query exit and storage/route invariance. These are reproducible counts of cards and controls, not measured retention, accuracy, service time or physical iPhone layout.

## Cycle 43 · comparison identity lookup and paging (2026-12-24)

Actual canonical catalog (Maker's Mark excluded as origin), prior comparison lookup → new: "Suntory Japanese" 0→5 recorded identity matches; "red wine" 0→16; "Buffalo Trace" 4→26. Broad name queries previously stopped at eight displayed results: the expanded lookup now reaches all 26 in 8/16/24/26 visible increments. "ripe cherry" and "black tape" remain zero (no sensory or training prose in comparison). Exhaustive old-match preservation test across canonical names, IDs, aliases and representative broad queries checks exact canonical name priority and no duplicate/origin IDs. Three initially failing DOM regressions verify identity lookup, append focus/control identity, every result reachable, Back restores all 26 and exact comparison, reset on new words, and IME guard. No measured service time, native viewport layout or actual producer/venue-bottle confirmation; counts are deterministic catalog search results.

## Cycle 44 · comparison-only dish context (2026-12-24)

Actual Maker's Mark and Woodford Reserve Rye: 3 union dishes, exactly 1 shared (Brick Oven Roasted Chicken), 1 left-only (Chicken and Waffles), 1 right-only (Famous Cornbread). Previously changing the contextual row required leaving the open comparison for a library dish filter and re-opening/rebuilding the comparison; now one selector change updates just that row, retaining the exact two stored reasons/cautions or explicit absence. Switching the second drink to Verdita while comparing cornbread preserves the same dish and shows two explicit absent suggestions (not incompatibility). History Back restores the local dish; clearing comparison returns to the library context. Three synthetic DOM regressions initially red, including recovery after a delayed menu download with the same selector and comparison DOM. One test fixture needed to wait for the delayed fetch to start before resolving it. No new pairing relationships, tested sensory compatibility, actual service speed or physical iPhone layout claim.

## Cycle 45 · offline cache verification (2026-12-24)

Synthetic worker cache with exact release bytes: 19/19 required cache entries (root and index are separate keys), food menu valid, 1/25 original PDFs. Delete the stylesheet, replace app.js with different valid JavaScript, corrupt food JSON and replace the PDF with partial content: now 17/19, menu not verified, 0/25. Cache absence returns zero without opening/creating it; blocked cache returns unverified. Network fetch and cache write calls both zero throughout the check. DOM tests cover uncontrolled offline page, exact displayed counts, incomplete core/menu status and a stale worker reply after controller change. Three initial red tests now pass after regenerating release hashes. Check is explicit and sequential to bound memory; no claim of persistent browser storage, whole-app physical iPhone offline testing, actual post-check availability or measured timing.

## Cycle 46 · in-profile original preparation (2026-12-24)

Before: open a new viewer tab and return to the profile, no confirmed cache write. After: one explicit in-profile action, no route change, exact verified readback required; zero network requests if the file is verified already. Synthetic worker request uses the real Verdita PDF bytes; rejects unlisted path without any request, partial cache/network failure, wrong complete PDF, quota failure and silent write failure; repaired complete bytes match. DOM tests verify missing controller and wrong response path, successful status, stale worker controller and preservation of the original view link. This is simulated interaction testing, not measured device download timing, storage persistence or native iPhone viewing.

## Cycle 47 · related reference relevance (2026-12-24)

Replayed previous exact scoring on the existing 359 canonical records and compared to updated ranking. Cross-family default cards 12 across 3 origins → 0; total suggested card slots 2,140 → 2,054; origins with fewer than six 3 → 21 (intentional, no filler). Actual Verdita suggestions sharing at least two indexed themes 4/6 → 6/6, Black Magic Lemonade 1/6 → 6/6; Grinch two-theme matches 1/6 → 2/6 (Grasshopper and Hooo Lawd now first). Sole RTD High Noon Black Cherry 2 red-wine suggestions → no automatic suggestions, explicit comparison still works. Plymouth Sloe Gin six suggestions → one explicit same-reference-producer link (Plymouth Gin), no claimed flavor equivalence. Maker's Mark keeps Maker's Mark 46 among first two plus same recorded subtype Larceny. These are deterministic catalog/heuristic comparisons, not expert sensory measurements or actual user satisfaction. Low confidence sensory text, duplicate generic tags and null producer/subtype cannot contribute false relationships.

## Cycle 48 · recorded ingredient lookup (2026-12-24)

Actual catalog: broad mint search 40 profiles, ingredient mode 1 (Verdita, exact “mint” line); broad lime 19 → 5 ingredient-list records; broad cream 80 → 3 ingredient-list records; broad bourbon 219 → 9 ingredient-list records; broad ginger 23 → 0 (no recorded ingredient word match, not evidence of no ginger in any drink). “gin lime” matches Verdita's two listed lines, no name/tasting/pairing or training-only matches. “ice” does not match “juice.” 34 profiles have ingredient lists. Exact Big Lebowski line preserves coconut cream (menu) OR whipped cream (training sheet), no combined current recipe inferred. One optional toggle rather than opening successive broad results; these are deterministic corpus counts and simulated interactions, not observed staff task time or confirmation of venue ingredients/allergens.

## Cycle 49 · practice reference inspection (2026-12-24)

Previously no in-round profile inspection; leaving practice discarded the exact card order and revisit list. Now one action after reveal and one Back to practice action retain the same question, visible answer, progress, trigger focus and optional marked-card repeat. Synthetic tasting card opens related reference and browser Back restores original profile, then closes to same revealed card; no Recent or other storage write. Build focuses readable original detail; pairing focuses recorded dish section; Escape/Back preserve answer. Style has no drink action. Simulated cross-tab bookmark removal invalidates the Saved study pool while profile remains open; toolbar reverts to Library, closing reaches correct empty Saved state with no old round. These are tested state transitions, not actual learning outcomes/timing.

Full test runner first attempt hit Node's 2 GiB heap limit at the end of the growing single jsdom test module (all printed individual assertions passed before process OOM; not a passing suite). The fixture deliberately creates isolated module instances for each test, which Node's ESM cache retains until the process ends. Split the same 173 app test bodies into two normal Node-discovered test files (107 + 66) sharing the unchanged fixture; no test deletion, skip, timeout relaxation or raised heap limit. Re-run the complete check.

Repeated complete run: 253/253 passed, including all 173 app cases, without increasing the heap.

## Cycle 50 · exact search contexts (2026-12-24)

Actual broad result sets unchanged: coconut cream 2 profiles, maple 68, coffee 36, lychee 1, lime 19, mint 40, gin lime 7. Previously field labels only; now algorithm supplies 3 exact examples across both coconut cream results, including Big Lebowski's explicit menu OR training cream wording and Appleton's separate tasting note and dessert pairing reason (not an ingredient). Maple 68 exact examples (54 contextual), coffee 36 (21 contextual), lime 19 (1 contextual), mint 40 (0 contextual), all query terms covered by bounded examples for these specific query sets. UI can omit a redundant identity example already visible on card, and longer queries may not fit every word in two examples; field labels remain. For ingredient-only result opening, previously focus on header and separate navigation to Service brief; now the same tap focuses the full recorded ingredient list with source caveat. Synthetic DOM verifies route, Back focus and exact strings; no real device timing or new research claims.

## Cycle 51 · nested-data reliability (2026-12-24)

Replayed previous and updated shared validator in separate VM contexts: 14/14 malformed synthetic active catalog variants accepted before → 0/14; 8/8 malformed synthetic menu variants accepted before → 0/8. Variants include numeric pairing reason, duplicate/empty dish ID, array confidence/body, nonboolean flags, unbounded/non-numeric strength, object source URL/editorial facts, invalid menu status/components/aliases/redirect and no current dishes. Current 359 canonical beverages/41 listed dishes validate; previous published git data at aa9130dc also validates (358/41). Minimal optional unknown reference and valid old-to-current menu ID accepted. DOM synthetic tests confirm catalog recoverable error before rendering, malformed menu leaves drinks usable, valid retry restores pending jambalaya and exact 3 results. This is structural validation, not proof of factual accuracy or a claim that production data was corrupted.

## Cycle 52 · nested profile navigation (2026-12-24)

Before: nested profile toolbar had zero one-step in-app returns; both visible close controls exited the entire inspection, although browser Back worked. Related-card return restored reading scroll but focused the toolbar, not the originating card. After: one contextual previous-profile control only when nested, named for the actual prior drink; one tap instead of leaving the profile and finding the origin again. Synthetic DOM traverses two nested related steps and Forward, restores exact 480px synthetic scroll and triggering card ID; direct-link comparison restores selected drink and all 16 previously displayed matches; double-tap during study returns only one step and preserves revealed answer, original trigger and unchanged local storage. Existing full-close behavior unchanged. This is an interaction-count and DOM verification, not measured phone latency or physical accessibility testing.

## Cycle 53 · offline repair (2026-12-24)

Before: read-only check could report 17/19 core entries and absent food with no repair for corrupt pinned assets. Synthetic cache with missing CSS, stale valid-JS bytes and missing menu: explicit repair obtains one exact older scoped CSS copy, makes exactly two network requests (JS and menu), persists exactly three entries, then verifies 19/19 core and menu. The already downloaded 1/25 original PDFs stays intact; no original or image prefetch. Concurrent requests share one repair; repeat on a verified cache performs zero downloads and zero writes. Wrong-version bytes, quota failure, silent discarded write and offline failure keep the missing entry unverified; valid retry restores it. DOM tests verify conditional action, readback report, controller-change staleness, and directly linked fatal catalog recovery without forced reload or saved-data changes. 24s network budget, at most 8s per request (not an actual device timing measurement); offline check remains read-only.

## Cycle 54 · continuous practice coverage (2026-12-24)

Before: selecting all 25 supplied training sheets drew a fresh random ten on each separately started round, so no guaranteed coverage even with multiple rounds. After: shuffle once, retain the unseen portion in session memory, continue through 10+10+5 with exactly 25 distinct questions and no replacement or forced restart. All 18 Whiskey general style prompts likewise cover 10+8 with exact sourced answers; tasting and selected-dish practice continue in the original scope. Simulated 13 deferred cards across two batches remain in queue; review 10, then 3, while five new cards remain available. No scores, permanent learner records or inferred learning outcomes. Search changes flush before continuation and close a stale session. Five new regressions; no physical-device timing claim.

## Cycle 55 · forward-compatible saved backups (2026-12-24)

Before: the display projection discarded unavailable IDs and group membership during import, and export used that projection instead of the full latest storage snapshot. A synthetic backup with a known legacy ID, one future ID and two groups previously lost one ID and the unavailable memberships. After: version-1 roundtrip keeps both canonical/future IDs and both groups; when the future profile becomes known in the test's newer catalog, unavailable count changes 1→0. Actual DOM uses synthetic unknown references: known-visible count remains one or zero (no phantom cards); export contains latest unannounced other-tab snapshot, unknown-only collection can export, quota failure retains pending unknown import and group through backup/retry over new remote changes. All 24 unknown-only groups count toward existing capacity, refusing a 25th group before any favorite write. Version-1 export refuses oversized data rather than truncating; old format/read limits preserved. No real user data used.

## Cycle 56 · coalesced profile history writes (2026-12-24)

Baseline synthetic jsdom: 160 scroll events called history.replaceState 160 times; a mocked SecurityError lost the intended reading point on Forward. After: same 160-event burst makes zero immediate history writes, latest 800px position survives immediate native-history Back/Forward, another 160-event burst settles to one write after 400ms idle and exact 1280px position. A rejected optional checkpoint keeps exact 765px in session memory; nested A→B→A visits retain independent 111/222/333px positions. Pagehide flushes the latest point; unchanged events do not write again. Session cache bounded to 128 profile entries. These are simulated event counts and positions, not native Safari performance. Actual browser throttling policies vary.

## Cycle 57 · flavor-first service previews (2026-12-24)

Actual canonical catalog: 332/359 ordinary preview strings changed from aroma-first to exact palate-first or precise confirmation text; 7 previously displayed only “Not separately specified/established” aroma despite recorded palate (E.H. Taylor Small Batch now caramel corn · butterscotch · licorice, Stagg chocolate · brown sugar · rye spice, Michter's caramel · vanilla · stone fruit). Those 7 generic-only previews →0. Stage partition: 253 reference palate, 55 conditional reference palate (exact reference scope kept), 36 expected recipe palate, five explicit style expectations, ten unresolved identity/flight confirmation-only. The three medium-confidence exact wine references (Thomas Schmitt QbA, Chalk Hill 2024 Sonoma Coast, Barone Fini Valdadige) now expose useful qualified palate in Service brief without asserting venue label/vintage. Unresolved ten do not gain flavors; two Red Bull style-only records preserve explicit expectation, not formulation or actual taste. All 359 retain original full notes, zero catalog/pairing changes, study eligibility/note arrays unchanged on actual data. Four regressions cover exact source-stage strings, scope, fallback aroma, and related/dish example integration. No actual guest experience or device timing claim.

## Cycle 58 · flavor evidence boundary (2026-12-24)

Actual catalog diff of filter membership: only two unresolved reference IDs (Four Roses Private Selection and Macallan 12) lose Fruit and Spice, four unsupported positive associations. Fruit 224→222, Spice 200→198; Citrus143, Herbal86, Smoke26, Roast105, Creamy61 unchanged. Perrier-Jouët retains Fruit via exact “fresh fruit” aroma while the separate “producer does not name separate palate fruits” sentence no longer counts as a positive palate row. Synthetic variants “does not name/describe” and “did not identify” also excluded. Broad search text and ordering preserved; unresolved exact palate/descriptor text labelled contextual so duplicate descriptor cannot erase scope. Chalk Hill scoped 2024 Sonoma Coast Fruit remains, and ingredient-search flavor evidence explicitly distinguishes profile from ingredient list. Original source text/catalog and 716 pairing relationships unchanged; no claim of tasted or verified availability.

## Cycle 59 · return from dish exploration (2026-12-24)

Baseline: zero named in-app returns from a profile-originated dish collection (native Back exists); the profile-to-dish action did not explicitly checkpoint its reading position or exact pairing control. After: one named, contextual 44px control only on the originating collection entry. Simulated DOM: 625px reading position and exact Redfish pairing control recovered after inspecting a second option and closing it; two immediate return taps perform one back navigation. Forward restores the contextual collection; removing the dish removes the button. Ordinary dish URL has no return; direct drink URL can explore, return and still close normally. No catalog or storage changes. Native iPhone rendering and timing not measured.

## Cycle 60 · independent collection order (2026-12-24)

Synthetic actual Old Fashioned search with a linked A–Z sort: a remote Best match/Compact/shortcuts-off write previously removed `sort=name` from the open profile URL and reordered the results. After: zero route mutations from preference-only events, identical result IDs/order and same open profile scroll node at 472px, while density and shortcuts update. A density-only write previously overwrote two unrelated remote preference fields (ABV ascending and shortcuts-off); now zero unintended changes. Explicit Sort still updates the stored fresh-launch default. Stored preference writes fail safely: simulated failure retains Compact in session, reports pending, then merges over remote ABV ascending on next explicit shortcut change. Simulated read-only access failure results in zero replacement writes. Four tests; no concurrent storage atomicity, physical device or performance promise.

## Cycle 61 · collection focus identity (2026-12-24)

Synthetic DOM on actual catalog: Aviation → Redfish collection → Beefeater → Return to Aviation → close formerly focused Beefeater; now focuses Aviation. Starting with an opened Roast Chicken example, exploring a different recorded dish then returning and closing formerly left the example disclosure collapsed; now reopens the original example and focuses its exact drink button. In these two reproduced workflows incorrect return targets 2→0. Existing revealed practice, ingredient-only and nested pairing returns still pass. No new navigation controls, persistent storage, catalog or pairing changes. No device or screen reader timing claims.

## Cycle 62 · nonblocking optional menu (2026-12-24)

Previously holding the food response in a synthetic unresolved promise prevented even the catalog shell from mounting; a foreground lookup timed out at the test fixture's ~2s wait. The code's food deadline was 10s and the first render waited on it. After: catalog/search and a Verdita profile open before the food response is released, menu controls disabled and loading label visible, one food request only. A valid late response keeps the same profile scroll node at 385px and bookmark focus. A deep-linked Redfish selection resolves to exact matching cards when the menu succeeds; removing the pending selection before a failed response and Retry does not restore it. Tests are controlled ordering/DOM checks, not absolute latency measurements. No data or offline cache scope changes.

## Cycle 63 · optional migration integrity (2026-12-24)

Simulated compatible upgrade with four exact older references: menu, Verdita PDF, Grasshopper PDF and Big Lebowski PDF. Current cache held invalid menu, another PDF's bytes at Verdita's URL, missing Grasshopper, and exact Big Lebowski. Baseline migration attempted only the missing write, skipped two corrupt destinations and would retire the older cache. After: exactly three targeted writes, no rewrite of valid Big Lebowski; all four read back correctly, old cache can retire. Simulated silent discard preserves old cache and all four exact files remain readable offline (including two invalid current entries and one missing). With no usable old copy or network, wrong optional menu/PDF returns 503 instead of misleading 200; no automatic purge. Zero network requests succeed in simulation, other-app cache unchanged. Runtime verification adds hash/schema checks only to optional menu/PDF hits; not a measured device-speed claim.

## Cycle 64 · scoped pairing brief consistency (2026-12-24)

The current catalog has five unresolved-status profiles with two retained conditional pairings each: Thomas Schmitt, Chalk Hill, Barone Fini (narrower sourced Medium references) and Red Bull Original/Sugarfree (Low conditional style expectations). Previously selection of any of those ten existing links produced “No reviewed suggestion” in Service brief despite the exact relationship in Food pairings. New conditional branch shows six source-scoped exact reasons and acknowledges four weaker recorded suggestions without presenting their rationale as established. Actual DOM tests verify first exact wine relation for each, both lower-confidence Gator links, a genuinely absent Redfish link, and unselected Chalk Hill names. No 716 relationship edits, new pairing claims, eligibility expansion or venue-stock claims.

## Cycle 65 · full tasting evidence scope (2026-12-24)

Actual canonical catalog partition already used by previews: ten confirmation-only records, 55 conditional producer/reference profiles, five explicit style expectations, 36 recipe expectations and 253 ordinary reference profiles. Previously full tasting and comparison did not label those ten confirmation-only notes as contextual, and conditional scope in Compare was below sensory rows. Now scope is adjacent to each affected profile/column before tasting content; unresolved aroma/palate/body/finish visibly identified as recorded context, exact note text remains. Actual Macallan/Chalk Hill comparison retains seven rows, raw Macallan cask-range text and exact Chalk Hill 2024 Sonoma Coast scope. Tests also verify Verdita recipe and Red Bull style labels; no flavor, catalog, pairing, inclusion or method claims changed. Simulated DOM coverage, not device or usability timing.

## Cycle 66 · comparative ingredient references (2026-12-24)

Before: Compare had seven rows and zero recorded ingredient list rows, even when either of the 34 canonical ingredient-list profiles was selected. After: one additional pre-tasting row for applicable pairs, exact list preserved; ordinary no-list comparisons remain seven rows. Big Lebowski (four list lines) vs Breakfast Old Fashioned (seven lines) shown simultaneously at the same place, with coconut versus whipped and maple versus brown sugar alternatives unaltered. No separate second-profile opening needed to view both lists; Back from optional full-profile inspection restores the comparison. Blanche Vol. 3 vs Casamigos Blanco displays existing explicit menu “Nut Allergy” warning and correctly unknown spirit list, not a safety assessment. No data, recipe, quantity, source or pairing changes. Test interaction counts, not observed service or device performance.

## Cycle 67 · separate oyster menu lookup (2026-12-24)

Actual menu roster 41→42 active (44→45 stored). Search “Rockefeller” previously had zero choices, now one source-backed distinct dish, alongside the three original active oyster identities. Four existing service labels Dinner→Lunch / Dinner, regular burger double patty explicitly scoped, dated history retained. No false inherited pairings (0 Rockefeller, all 716 existing preserved). DOM confirms exact result, garlic bread and unspecified topping, 0 reviewed suggestions, no active pairing practice or misleading browse-all-for-dish action; one real clear-dish button restores Wine family scope. Legacy Frenchmen Fried alias and beverage catalog preserved. No fresh menu-wide check claim.

## Cycle 68 · targeted Rockefeller coverage (2026-12-24)

Rockefeller 0→2 independent editorial references (sparkling and still wine) based on precise primary product and official dish sources. Catalog pairing count 716→718 across all 42 active dishes; prior 716 unchanged. Actual DOM returns exactly those two profile IDs, conditional reason, 2026-12-24 evidence and two eligible practice cards. The previous empty-state workflow remains tested with a synthetic catalog that omits the two new links, keeping every other match and filter. No new tasting, ABV, current topping, availability, ranking or tested-taste claim. Two beverage records change only by appending one relationship each, plus aggregate audit counts.

## Cycle 69 · dish word-boundary relevance (2026-12-24)

Actual 42-dish catalog: query "ham" 1 misleading result (Holy Sunday via graham) → 0; "fish" 4 results (Redfish and three crawfish-related dishes) → 1 (Redfish). Exact recorded aliases "Frenchman Fried Oysters" and "SCorn Ribs" each 0 → 1, with the original alias visibly labelled when needed. "Bread" retains seven prior matches, "crab cake" retains three, "brunch crab" remains one; "hush puppies" 0 → 1 from the existing joined Hushpuppies name. All dish identities and menu data unchanged. These are reproducible lexical search counts and synthetic DOM interactions, not evidence of menu availability, ingredient absence or allergen safety.

## Cycle 70 · original training build comparison (2026-12-24)

Before: comparison had zero side-by-side original training detail; reading the second source required leaving the comparison to open its profile and training disclosure. After: one optional disclosure for any two of the 25 supplied pages (300 possible unordered pairs), aligned ingredients, build/batch, ice and presentation, with exact source page numbers and PDF links. No control when either original is absent, no change to seven standard rows or the conditional recorded-ingredients row. Actual DOM verifies exact all four fields for original Blanche Vol. 3/page 4 and historical Vol. 2/page 29; separate current menu warning and historical caveat, no inferred recipe. Big Lebowski/Breakfast references retain separate whipped cream/brown sugar and disclosure across dish change. Previous profile restores open comparison. Exact 237/237 transcribed lines matched own original PDFs. Synthetic interactions only, not physical iPhone or staff effectiveness measurements.

## Cycle 71 · historical dish routing (2026-12-24)

All three preserved historical dish links previously changed their URLs to distinct replacement IDs with zero explanation. After: 3/3 retain original public link while canonical selection continues to return only the current dish's exact existing pairings; actual historical name from recorded menu data and separate-dish caveat. DOM verifies old Mac link through empty Wine selection, browse-all, Hop Gun profile, comparison and return, then explicit current selection and clearing; delayed Fried Oysters link resolves once to Frenchmen Fried Oysters and updates the existing open Champagne profile. Route test covers all three historical names, same-ID current links and unknown IDs; no menu/recipe/ingredient/strength/pairing data changes. No real venue or device behavior inferred.

## Cycle 72 · first real live Chrome walkthrough and related-reference relevance (2026-12-24)

Published release 04e2a0bd122fed075dd5ac11 was exercised in cloud Chrome at reported viewport 1363×936 (document width 1348); 359 visible profiles, 42 menu dishes. "Ham" returned zero; Rockefeller returned exactly two source-qualified recommendations. Opened Big Lebowski vs Breakfast Old Fashioned with exact current-list alternatives and source pages 23/22 and all four training fields; nested profile Previous restored original open build comparison and second-profile focus. Real controlling worker reported 19/19 core cache entries, food verified, 0/25 originals; saved Big Lebowski original locally and rechecked 1/25. This is a connected desktop-browser cache-integrity check, not an offline-disconnection, installed-iPhone or VoiceOver test.

Before: six generic same-subtype related references for Big Lebowski, five with no meaningful specific recorded connection. After: five specific recorded-term links (Hooo Lawd: espresso/whipped cream; Turbo Lover: espresso/Borghetti; Espresso Old Fashioned: espresso; Frozen Milk Punch: nutmeg; Grasshopper: whipped cream). Explicit labels identify lexical reference overlap, not equivalent recipes. Generic House cocktail with no supported list/themes now yields no fabricated fallback; direct compare lookup remains. Actual live Chrome exposed two named Close profile buttons; candidate retains one and a decorative pointer-only scrim. Hardcoded Sept 7 footer becomes accurate item-level check-date wording. Candidate DOM/Node tests 322/322, not yet browser-verified or published.

## Cycle 73 · reciprocal recipe related-reference relevance (2026-12-24)

Live Turbo Lover espresso cocktail had six related choices with four only a single generic Spice theme (including two Bloody Marys), omitted Big Lebowski and Hooo Lawd. Current candidate recommends five with named, specific evidence: Big Lebowski (espresso/Borghetti), Espresso Old Fashioned (espresso), Grasshopper (cacao), Hooo Lawd (espresso), and Gris-Gris Rita (two positive recorded Spice/Roast themes). Across all 36 Cocktail/Mocktail origins, compare directly against preceding tested cycle: 178 default slots → 157; category-only/single-theme-only slots without specific recorded connection 44 → 0; two no-evidence origins remain without forced suggestions. Reciprocal recipe-term evidence, no cross-family transfer and no positive Low sensory promotion; historical Pimp Chalice → Voodoo Child shares exactly yuzu and egg white from their recorded lists. Explicit comparison lookup is unchanged. Simulated catalog/DOM counts and an observed live baseline, not a claim of taste equivalence or measured customer behavior. Cloud-browser zoom shortcut did not change its measured 1363×936 viewport, so narrow/large-text layout remains unverified.

## Cycle 74 · interrupted study (2026-12-24)

Real live desktop baseline: Study builds, reveal first card (The Mistress), Review again later, then Back to results from Grasshopper (card 2/10); starting same study reset to Lavender Love Spell at 1/10. Candidate DOM: resume 2/10, same question and exact revealed answer, one deferred card and 15 unseen original sheets survive; all four modes preserve matching selection identity and explicit End permits a fresh round. One click to resume, no new localStorage field or route change. Five new red-to-green DOM tests. Reload/tab eviction is still a limitation, and candidate not yet visually verified on deployed Chrome or physical iPhone.

## Cycle 75 · same-tab recovery (2026-12-24)

Before cycle 74: 0 of 4 study modes retained place on leaving the panel. Cycle 74: 4/4 on matching in-page selection, zero on reload. Candidate cycle 75: all modes share a bounded ID-only sessionStorage checkpoint with exact selection revalidation, no permanent-history or catalog writes. Simulated fresh DOM instance seeded with prior tab storage restores original build card 2/10, exact revealed source answer and deferred card after completing the batch; pairing must match its dish and all eligible IDs; missing ID rejected, failure leaves in-page pause available, full completion/end removes correct mode. Five additional tests, including failed deletion warning and successful retry. Browser reload and physical device remain unverified before release.

### Live verification of cycles 74–75

PR #17 deployed with exact tested tree; 334/334 local tests and both CI versions passed. Live Chrome showed update-ready while two old synthetic tabs controlled previous release; closed only those tabs and reopened current library. Original sheet Snake Oil Salesman marked; Grasshopper card 2/10 revealed (571 visible characters), Pause & browse returned Resume builds (2 of 10); resumed identical name and answer; actual same-tab reload also offered Resume builds (2 of 10), same exact visible answer, End practice returned Study builds (25). This includes real connected desktop service-worker upgrade and reload, not physical iPhone, VoiceOver, or offline-disconnected verification.

## Cycle 76 · first constrained-width live audit (2026-12-24)

PR #18 fixture test-only deployed with 336 tests, no product change. 320/390/768 CSS viewport widths measured in desktop Chrome. 320 home/refine/dish/revealed training practice: document and body width 305/305 (desktop scrollbar), zero selected container overruns. 390 home/dish: 375/375, zero; 390 opened original comparison profile reading pane 375/375. 768 dish: 753/753. 320 Big Lebowski profile + expanded original-build compare: hero 265 client vs 288 scroll width, reading pane 305 vs 308, actual horizontal scrollbar (exact strength item right edge 308; parent right edge 285). Angel's Envy long profile title 238px tall, 36px font and 39.6px line height in 265px width. Menu link 30px high; Source details 35px. Desktop browser geometry, not actual iPhone. Candidate CSS bounds strength and wraps, reduces only <=380 heading size via relative clamp, raises two targets, and tightens diagnostic classification; after-deploy measure against same fixture.

### Live cycle 76 after-measurement

PR #19 deploy, exact tree and ten asset paths matched. At identical 320 CSS width, Big Lebowski hero 265/288→265/265 client/scroll, vertical reader 305/308→305/305 (no horizontal scrollbar), strength still reads ABV not published / Recipe dependent. Original build comparison expanded: eight measured rows all 243/243, reader 305/305. Menu link 30→44px and original-build Source details 35→44px. Angel’s Envy title 238→132px (-106px, 44.5% less height), 265px width, font 36→30px, line height 39.6→33px; at 390 width still 36px and 158px title height. Actual connected Chrome iframe measurements using fixed CSS viewport, not device accessibility or user performance results.


### Cycle 77 baseline · profile breadcrumb

At 320×720 CSS pixels in actual Chrome, after opening HoneyDew from long Angel’s Envy: breadcrumb list 265px client width, 447px scroll width, 50px client height; screenshot showed a horizontal scrollbar and truncated current crumb, with the complete current name repeated immediately underneath. Long-profile open section chooser leaves 434px reading pane at 720px height; selecting Service brief closes it, focuses the actual heading and restores 598px reading area. The related return includes the full prior name, without truncation. These measured layouts are not phone or large-text verification. Candidate changes only the breadcrumb rule and test fixture; after-deploy measure 320×568/720, 390×844 and unchanged desktop.


### Live cycle 77 after-measurement

PR #20 exact tree, Node 22/24 CI, Pages and eleven live paths verified. At 320×568 in actual desktop Chrome, HoneyDew list width/scroll 265/447→265/265, height 50→44px; three ancestor links 44px, full heading and exact semantic current label retained. Long-profile chooser open reader 292px, selecting Service brief restored 446px and correct focus; nested HoneyDew chooser open 214px, Tasting selection restored 368px/focus; named previous profile returned. No selected-container overflow at 320×568, 390×844, 768×844. Desktop current crumb normal. These are actual browser geometry, not physical phone/touch or accessibility certification.

### Cycle 78 flavor-index precision

Actual cycle 77 live query Redemption Rye + Fruit yielded “Palate: spearmint / Aroma: spearmint”; Herbal also correctly listed both. Before/after exact set comparison across all 359 distinct profiles: seven spurious spearmint Fruit notes removed across five profiles, three spurious peppermint Spice notes across three, zero added; no other note relationships removed. Fruit 222→221 profiles (445→438 exact note links); Spice 198→195 profiles (326→323). Remaining five theme counts unchanged. All original source text preserved and mint still Herbal. No sensory testing or new flavor claim.


### Live cycle 78 after-measurement

PR #21 exact tested tree, Node 22/24 and nine live paths verified. Real Chrome old-worker query Redemption Rye/Fruit included wrong mint card; after observed update-ready and own-tab close/reopen, exact card absent (results 2→1, genuine Redemption High Rye Bourbon red berries still present). Herbal retains two spearmint notes. Suntory Toki/Spice false card 1→0, Herbal displays peppermint and thyme. No tasting data altered.

### Cycle 79 quantified coverage

Exact set comparison 359 canonical records: 41 new pre-existing note/theme relationships, 0 removed (21 Fruit, 3 Citrus, 9 Herbal, 7 Spice, 1 Roast). Fruit profile count 221→227, Spice 195→196; all other profile counts unchanged. The added themes reveal already documented notes (including E.H. Taylor dried fig, Far Niente honeydew/nectarine/fig, Corazón conditional charred jalapeño) and do not introduce new evidence or ingredients. Whole-catalog counts, not real tasting or user time.


### Live cycle 79 after-measurement

PR #22 exact tree, Node 22/24 CI, Pages and nine live assets verified. Real previous-worker Far Niente/Fruit and Corazón Blanco/Spice each returned zero. After update-ready notice/own-tab close/reopen, each exact card present: Far Niente Fruit match Palate Honeydew and nectarine; Corazón Spice match Conditional reference, Aroma charred jalapeño. Original evidence and qualifiers retained.

### Cycle 80 search relevance

Real live Chrome broad query “pear” first five: Spearfish Amber, Branca Menta, Clase Azul Plata, Fernet-Branca, Four Roses former Yellow Label. Candidate deterministic before/after: 52 results unchanged, Spearfish rank 1→46, Four Roses 5→1; first five all explicitly contain pear notes (Four Roses core and single barrel, Hakushu, Ichiro’s and Michter’s Rye). “ice” 204 results unchanged, first Iced Tea stays first, second changes from spiced rum to Southern Sweet Tea. 12 representative query ID sets unchanged, including rum, maple, coconut cream, exact Old Fashioned, Buffalo Trace, Tito’s, ham, pepper, mint and fig. No time or user behavior claim. Actual after-release browser order pending.


### Live cycle 80 after-measurement

PR #23 Node 22/24 CI, Pages and nine live assets exact. Actual Chrome after observed update-ready and own-tab close/reopen: all 52 pear results retained, first five Four Roses core/Single Barrel, Hakushu 12, Ichiro’s Malt & Grain, Michter’s Single Barrel Rye (source excerpts pear); Show 10 more renders all 52 and Spearfish rank 46 with visible “Partial-word search matches: name / identity · research caveats”. Ice top five Iced Tea, Southern Sweet Tea, Black Magic Lemonade, Frozen Bourbon Milk Punch, Saint Vallencourt. Exact Spearfish Amber search returns only that profile. No measured user-time or phone claims.


### Cycles 81–82 baseline: actual short-screen service link

Real Chrome fixed 320×568 CSS viewport, dish route roast-chicken and Fruit selected: heading top 1437px at scrollY 0; manual Enter the library jumps to heading top 24px, scrollY 1413 (+1 user action). Pairing finder width 245px, 114px Pair with select and 87px Fruit select, visually “Brick…” and “Fr…”. At 390px finder width 315px and selects 153/118px. No measured horizontal container overflow. Candidate initial jump and <=380px stack; after-deploy geometry and focus required, not actual iPhone or user time.


### Live cycles 81–82 after-measurement and cycle 83 baseline

PR #24 exact tree, Node 22/24 CI, Pages and nine live assets verified. Actual 320×568 previous-worker fresh dish heading top1542px/scroll0; after update-ready close/reopen, fresh heading top23px/scroll1414, focused stageTitle and no extra click. Fruit selection native controls width 114/87→215/215 client (44 outer height, no overflow); 390 widths unchanged 153/118. Actual result for roast-chicken/Fruit with vanilla query: 72 profiles, focused resultCount top24, scrollY2408, original search input top -2297 (more than four 568px heights). No direct mobile edit-search control; candidate one tap. Actual geometry, not user performance or physical device.


### Live cycle 83 after-measurement and cycle 84 baseline

PR #25 exact tree, Node 22/24 CI and nine live paths. Actual Chrome 320×568 combined roast-chicken + Fruit + vanilla: 72 results, field top -2309, button 44px. One Edit search click: original input top 111, focused, seven characters selected, same 72 results and exact dish/flavor. Typed pear + Enter: 12 results, focus resultCount top24, same filters, no selected-container overflow. Fresh top-level scoped query resultCount focus/top24, scroll1448. Load More: 72 rendered, focused Monkey Shoulder top828/scrollY11913; real reload: 42 rendered, scroll 0, still 72 total text. This is actual browser baseline for restoring expanded collection, not actual phone or user performance.


### Live cycle 84 after-measurement and cycle 85 baseline

PR #26 exact tree, Node 22/24 and nine live paths verified. Real same-tab Chrome before reload 72 rendered cards, scrollY11913, focused Monkey Shoulder top828. After reload, all 72 cards immediately (previously 42), scroll briefly 0 then settled at 11913, Monkey Shoulder top808. No focus theft or claim of instantaneous restore. Actual 1792 Small Batch roast-chicken selected-card pairing block measured height206px/width271px, generic-only Consider panel63px. Current deterministic count across 718 pairings: all include generic reference confirmation, 406 only that warning. Candidate combines confirmation in existing scope line, retaining other exact warnings. Actual after-deploy measurement pending.


### Live cycle 85 after-measurement

PR #27 exact tree, Node 22/24 CI, Pages and ten live assets verified. Actual same 271px pairing area width for 1792 roast-chicken card: baseline height206px with 63px generic-only Consider panel; after update/reopen height149px, 57px saved, reference confirmation visible in scope line and unchanged reason. Full profile still contains exact generic caution. Casamigos Blanco ceviche card still has exact spirit-overpowering and chile-heat warnings. 718 reasons and detailed cautions unchanged. Desktop browser measurement only, not phone, tasting or measured user performance.

### Prospective dish suggestions (cycle 86, published)

Actual live Chrome Wine/Citrus + dish finder query “brunch crab”: Crabcake Benedict advertised four full-library suggestions, selection then yielded 0 drink profiles. Independent deterministic calculation over the 359 distinct entries: 16 of the 42 active dishes have at least one Wine/Citrus match (Redfish 2, Crabcake Benedict 0); 26 would return an empty selection. The new finder displays both prospective and full-library counts and optionally hides zero-match rows before choosing. Eight synthetic filter scenarios × 42 active dish choices compare the computed counter to the actual selection while retaining remaining restrictions. No observed staff timing or venue-stock comparison; actual after-deployment 320×568 Chrome confirmed zero current/four overall for Crabcake Benedict, matching-only 16 dishes, Redfish two current/13 overall and exactly two filtered results. Label 44px, no measured issues.

### Exact tasting reference retrieval (cycle 87, published)

Recorded-data computation across 359 distinct profiles: 349 have conservatively eligible tasting rows (2,980 rows, four original stages). Counts are text-query eligibility, not verified venue sensory characteristics. Broad search remains available; tasting-only scope matches word beginnings, skips negative/unknown clauses and unresolved identity-only references, and retains full original lines with stage and scope.

| Query | Ordinary broad search | Tasting notes only |
|---|---:|---:|
| honey | 159 | 68 |
| pear | 52 | 18 |
| coffee | 36 | 15 |
| smoke | 35 | 26 |
| dry | 49 | 43 |
| sweet | 142 | 87 |

Live baseline Chrome confirmed 159 results for honey; the candidate's top five are exact documented palate honey notes, while prefix-only honeydew/honeysuckle remain clearly labeled when present lower in the results. No claim these are physically tasted or measured in service. DOM tests verify direct tasting section focus, mutually exclusive scope, explicit sort, conservative rejection of negatives and unknown terms, saved/route recovery, match-count integration and continued availability of broad search. Actual after-deployment Chrome 320×568: honey 159→68, Blanton’s Gold first (Palate honey/Aroma honey), tasting section aligned to reader top118px; close returns to mode and count. No measured layout errors or real phone/VoiceOver claim.

### Stage-refined tasting lookup (cycle 88, published)

Deterministic stage evidence counts (distinct drink profiles; one can occur in several stages):

| Query | Any stage | Palate | Aroma | Body | Finish |
|---|---:|---:|---:|---:|---:|
| smoke | 26 | 9 | 16 | 0 | 7 |
| dry | 43 | 7 | 1 | 5 | 34 |
| honey | 68 | 43 | 29 | 2 | 10 |
| sweet | 87 | 52 | 16 | 4 | 28 |
| silky | 15 | 0 | 0 | 11 | 4 |

Each count uses eligible recorded text, not physical taste evidence or ingredient verification. Four composite synthetic scenarios verify all-stage/current-stage counts and every active dish count against independently filtered lists; cross-stage multi-word matches cannot satisfy a single-stage request. Options update in place, zero-result recovery keeps selected stage, scope switch and share links do not leak stage. Actual 320×568 desktop Chrome showed the exact predicted smoke counts; Palate yielded 9 profiles with all Palate rows, Finish 7 with Finish rows; Body 0, recovery offered and returned 210 body-note profiles. Stage chooser 168×44px, no measured layout issues.

### Recorded recipe-to-product navigation (cycle 89, published)

Actual live Espresso Old Fashioned: seven recorded ingredient lines, zero direct product-reference controls, Old Forester Rye and Licor 43 plain text. The new local index identifies **16** recipe/product links across **14** cocktail profiles and **13** separate product profiles: **7** exact normalized product names and **9** explicitly scoped name-level cross-references. One click can open a separate reference; reciprocal references navigate back to a cocktail without another search. Existing source contents unchanged. All linked original lines checked against their recipe entry; unknown/different variants remain unlinked; independent tests cover duplicate cases, missing or renamed product, unresolved identity and exact origin focus/scroll. No stock, current recipe, product equivalence or actual service-timing claim. Actual 320×568 browser Big Lebowski showed original Svedka catalog link (130.5×56.9px) and original training link; no measured layout issues, separate reciprocal source rows and exact training focus on return.

### Original training-to-product reference navigation (cycle 90, published)

16 exact preserved catalog-line reference rows plus 16 exact original training-page/line rows (3 exact product names, 13 name-level) produce 32 source rows and 17 unique recipe/product navigation pairs across 15 cocktails and 13 products. Fifteen catalog relationships also have a training row; Aperol Spritz remains catalog-only, Snake Oil Salesman training-only. A combined reverse card displays each source separately without claiming recipe consistency. Original sheet transcription, build, comparison and study evidence remain unchanged. Synthetic navigation confirms training-only opens the existing source disclosure and returns to the original reverse link; exact training occurrence is restored when the same product also appears in catalog ingredients. Actual Big Lebowski → SVEDKA → Previous returned original training source focus and open disclosure at scroll2991; actual Corazón Blanco training-only Snake Oil link opened page11, catalog Silver plain text intact.

### Qualified numeric strength range retrieval (cycle 91, published)

Deterministic counts from the 359 distinct current profiles, using only numeric product-reference evidence:

| Strength evidence | Distinct profiles |
|---|---:|
| Numeric product reference | 223 |
| Reference ABV ≤15% | 15 |
| Reference ABV >15–40% | 78 |
| Reference ABV >40% | 130 |
| Menu-designated non-alcoholic (not included in numeric ranges) | 11 |
| Strength not established | 125 |

The three ranges partition exactly 223 qualified product reference profiles; 0, 15, 40 and 100 synthetic boundaries checked; menu designations, label-dependent values and invalid numeric values do not silently enter the ranges. All 36 distinct Wine profiles are strength-unconfirmed, so a zero numeric range cannot be interpreted as no suitable wine. Prospective evidence counts and exact selected results compared in four composite scenarios across dish, taste stage, scope and query; old evidence filters and ABV sort remain intact. No verified actual venue serving or alcohol-amount claim. Actual 320×568 desktop Chrome: full strength counts 359/223/11/125 and ranges 15/78/130; ≤15% 15 cards all Reference ABV, 215×44 select, note visible; Wine zero → explicit 36 unconfirmed Wine results. No measured horizontal overflow.

### Compact search mode selector (cycle 92, published)

Actual prior 320×568 Chrome group client width 247px, height 96px in broad mode (222×44 and 172×44 buttons in two rows) and 205px with the tasting explanation. Active and inactive button background and border identical after hover. Candidate three short choices retain 44px minimum height, one responsive grid, visible check mark and selected contrast, plus explicit return to all text without widening other filters. DOM confirms broad→tasting→Palate→all text restores the original count/query/family/dish, ingredient toggle existing behavior remains, accessible labels include the visible text. Actual after-deployment 320×568 Chrome same 247px width, broad 44px (52px saved), tasting 133px (72px saved), all three buttons 44px tall and widths 71/90/78 on same row, visible checked marker and distinct border/background, no measured issues. Honey roast chicken Palate 32; explicit All text restores 116 same-dish honey matches and clears stage.

## Cycle 93 · supplemental recipe ingredient references

Baseline: 0 separate product-note disclosures for these missing names. Candidate: 10 sourced product notes available through 13 exact recipe/product associations across ten cocktail profiles; 13 original sheet excerpts and five exact recorded ingredient lines. One tap to reveal inside the existing Service brief, without another route, catalog entry, extra storage or source merge. Counts are verified by regression fixtures, not staff behavior or real-world effectiveness.

Cycle 94: all ten relevant profiles expose two optional discovery paths (section chooser or one direct button under the original training ingredients). One button activation from an already open training build reveals/focuses notes; no new route. Synthetic focus verified, actual narrow-width rendering pending.

PR #33 actual desktop Chrome 320×568: training Ingredients jump 223×67.6px, note section width239 and focused at top118.3px after activation; no measured overflow. Two new source links 17px tall; next refinement improves these targets. No physical-device or disconnected-network result.

Cycle 95: 10→15 unique supplementary product notes, 13→19 exact recipe/product associations, 10→12 cocktail profiles with optional notes, 5→10 separately recorded ingredient lines. Original 237 training lines remain unchanged; counts reflect dataset not observed staff behavior.

Cycle 96: existing actual source anchors measured 17px; new flexible targets specify min-height 44px and wrapping with safe new-tab links, separate reference labels and date. Actual after-measure pending.

PR #34 actual 320×568 Chrome: Big Lebowski replaced the two 17px source anchors with two 104.5×50.5px controls. Hooo Lawd Brancamenta three source links 104.5×50.5, 104.5×50.5, and 217×44px, client/scroll widths equal and no measured overflow. One pre-existing 20px unrelated anchor remains. Verified labels/URLs/sources distinct; no physical phone or true offline test.

Cycle 97: 0→10 directed shortcuts between existing notes tied to 3 shared products (Caffè Borghetti in three recipes, Tempus Fugit cacao and Munyon's Paw-Paw in two each). A direct activation now opens the destination note instead of requiring manual search and another disclosure. All 19 original associations unchanged. Exact source line, one-tap navigation and return focus/scroll verified synthetically; actual after-release check pending.

Cycle 98: baseline actual “Caffè Borghetti” 0 profile results/0 supplemental results; candidate retains 0 profile results and displays 1 separately named product, 3 exact recipe references. Dataset all 15 full names now resolve their respective 19 source-specific recipe associations; 8 previously zero broad/recorded ingredient searches and 6 zero original training ingredient searches. Synthetic filter intersection and exact return verified; actual after-release pending.

PR #36 actual 320×568: Caffè Borghetti 0 profiles unchanged, 1 product/3 separate recipe references (open), each 221×73.1px panel width247, zero measured overflow. Hooo Lawd opens exact note top118.1, immediate focus not observed (synthetic passed); close restores exact Hooo/Borghetti button and disclosure. Wine hides panel retaining query.

Cycle 99: five new educational ingredient terms, 10 exact term/profile associations across 9 cocktail profiles, 7 recorded and 10 original training excerpts unchanged. One existing ingredient disclosure rather than another dashboard; product notes and general ingredient definitions separately labeled.

Cycle 100: 7 general technique definitions, 26 term/profile associations across 17 original sheets, 27 exact line excerpts (one duplicate term in separate original Build/Ice fields). One optional disclosure, source links and nested profile return, no change to 237 normalized source lines.

Cycle 101: 12 unique source-backed educational terms, 10+2 unique review batch and 3 terms for Fortunate Son selection; one optional existing result-bar action on narrowed eligible scope. Synthetic exact resume and End clearing verified, no additional permanent user data.

Cycle 102: original Build/Ice/Presentation field jumps directly open and focus the single technique disclosure, preserving selected field; disabled stale term practice start rejected. DePeache exact 2 Build/1 Ice terms, no unrelated Presentation control; synthetic verified.

Cycle 103: 15→14 supplementary-only products by consolidating Brancamenta into existing reviewed Branca Menta profile; 32→34 direct source-specific catalog/training links, original evidence preserved. Actual source audit also found hidden Study terms had computed display flex and height44 on unfiltered home. Explicit hidden CSS contract applies to all hidden controls; after-measure pending.

PR #38 actual 320×568: hidden Study terms height44/computed flex→height0/display none; Brancamenta search returns two normal profiles (canonical first, Hooo Lawd second), no duplicate product result. Existing profile retains producer and separately named menu reference and reciprocal exact original page24 line.
