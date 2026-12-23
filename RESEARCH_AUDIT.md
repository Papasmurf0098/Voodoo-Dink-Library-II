# Drink and pairing audit — September 6, 2026

## October 3 follow-up — complete category evaluation

The [October 3 category reports](audits/2026-10-03/README.md) account for every one of the 359 stored records (358 distinct profiles). Each active `research.flavorCheck` identifies the type and limits of the latest check. Some checks support exact product notes; others establish only an identity, a reference vintage/release, partial sensory stages or recipe-based expectations. Indexed-only and inaccessible evidence remain identified rather than being counted as fully verified.

This pass corrects aroma/palate transfers, unsupported body and finish precision, reference-vintage ambiguity, recipe-version conflicts and pairing explanations that relied on removed notes. The previous audit is preserved in `audits/2026-10-03/baseline-flavor-audit.json`; the September 18 figures below are historical.

The [venue menu](https://voodoobayou.com/menu/) was retrieved October 3. Corn Ribs now specifies cane vinegar aioli, Parmesan and blackening, replacing its historical cheddar/crema/pork topping. Both linked drink-pairing reasons were updated. The blackening blend and heat level are not specified. Other food source dates are preserved; this does not represent an exhaustive new food or inventory audit.

Supplied training recipes support expected cocktail flavors, not measured finished-drink balance. Differences between the sheet and menu, incomplete batches, unnamed ingredients and unconfirmed served versions remain explicit. Historical recipe lists are retained in the category evidence when active ingredient lists are corrected.

No firsthand tasting, venue bottle-label inspection, current stock confirmation or measured cocktail ABV is claimed. Existing IDs, strengths, dish destinations and pairing counts remain stable. The app's cache version changes so installed clients can refresh the reviewed data.

## September 18 follow-up — flavor and pairing sweep

Completed a structural and editorial-rule sweep of all 359 stored records (358 distinct profiles) and 696 visible pairing suggestions. This is **not** independent re-verification of every tasting claim. Six profiles received targeted fresh source checks; 353 stored records retain earlier evidence and are explicitly marked as not independently reverified in this pass. No confidence ratings were promoted. All 11 unresolved profiles/flights remain unpaired.

The per-record coverage, corrections and remaining questions are in `data/flavor-audit.json`. Run `node scripts/audit-flavors-2026-09-18.mjs` to check the dated migration outputs; `--write` regenerates them after review. Do not reuse this dated migration for future source verification.

### Fresh source-backed corrections

- [Angel’s Envy](https://www.angelsenvy.com/us/en/whiskeys/signature-series/port-wine-finished-bourbon/): restored the producer’s lingering sweet impression; removed the pairing’s unsupported dry-finish claim. Aromatic sweetness is not a sugar measurement.
- [Balcones Texas Pot Still](https://www.breakingbourbon.com/review/balcones-texas-pot-still-bourbon): separated nose, palate and finish more faithfully to the published sample review, rather than treating them as interchangeable.
- [Chopin Potato](https://chopinvodka.com/product/chopin-potato-vodka/): removed an unsupported grain descriptor. This does not resolve which Chopin expression the venue stocks.
- Verdita: added ingredient-led expectations from [Breckenridge Gin](https://breckenridgedistillery.com/spirits/breckenridge-gin/) and [Cocchi Americano](https://www.cocchi.it/en/wines/americano/), with unknown proportions still explicit.
- Gris-Gris Rita and Jameo’retto Sour: included a botanical citrus/spice expectation from [Munyon’s ingredient list](https://munyonspawpaw.com/our-recipe/). The [venue menu](https://voodoobayou.com/menu/) confirms these named ingredients, not sensory intensity or finished ABV.

### Pairing corrections and safeguards

Removed the generic dry-finish assertion from whiskey/chocolate pairings, an unsupported smoke assumption for Los Vecinos, duplicated honey-butter wording, and blanket light-tannin/earthy assertions for Pinot Noir. The richer Meiomi and Belle Glos references now suggest roast chicken instead of using the generic light-Pinot/fish rationale. Hop Gun’s corn-rib explanation now identifies malt, hops and chipotle explicitly.

The UI now supplies contextual cautions for spirits with delicate dishes, alcoholic drinks with explicitly chile-bearing dishes, and sweet dishes with potentially drier drinks. These are editorial risk flags, not a complete chemical or sensory model. Alcohol or hop bitterness can intensify heat; sweet dishes can shift perceived balance. See [WSET’s component-based guidance](https://www.wsetglobal.com/knowledge-centre/blog/2023/july/13/four-rules-to-masterful-food-and-wine-pairing), [WSET on sweetness and heat](https://www.wsetglobal.com/knowledge-centre/blog/2020/december/21/winter-wine-and-food-matching), and [CraftBeer.com’s sensory discussion](https://www.craftbeer.com/beer-and-food/science-says-youre-wrong-about-pairing-ipas-and-spicy-foods). None of these sources tested the app’s specific combinations.

Flavor descriptors are not ingredient or allergen declarations. Citrus aroma does not establish acidity; vanilla and caramel aromas do not establish sweetness. Preparation, temperature, dilution and personal preference matter.

### Gaps that remain open

Independent source re-verification remains outstanding for 353 records. Thirty distinct profiles still carry Low confidence. Exact bottles/releases, flight contents, unspecified cocktail quantities, wine vintages, and live inventory require venue confirmation; do not fill them by guessing. Published notes also do not verify the actual poured sample. Food item-level review dates were not blanket-updated merely because the location-linked menu was re-read.

This release adds automated data, guidance and DOM coverage, including offline caching of the new module. It does not claim an in-person tasting, a complete current venue inventory, or desktop/mobile visual verification.

## September 7 follow-up — current menu corrections

The [same location-linked menu](https://voodoobayou.com/menu/) returned refreshed content on September 7 after an initial retrieval still returned the older page. The newer version explicitly lists **Bourbon Peach Tea** and **Garden District Ceviche**. This resolves their omission; it does not establish the restaurant's precise menu-change date. The separate PBG endpoint remains unavailable.

- Added six distinct cocktails: Bourbon Peach Tea, Verdita, Gris-Gris Rita, Jameo’retto Sour, Blanche Devereaux Vol. 3, and Espresso Old Fashioned (also labeled Carajillo).
- Preserved DePeache Mode and Blanche Vol. 2 as historical recipes. They are not aliases for the new drinks. Pimp Chalice and Voodoo Child were also absent from the refreshed listing and are marked accordingly, without asserting discontinuation.
- Corrected the existing private-barrel Old Fashioned record to the menu's alternative base choices: Blanton’s, Jefferson Ocean **or** Woodford Double Oak. Kept its original ID for bookmarks.
- Restored the three named flights to menu-listed status; their compositions remain unspecified, so flavor-led pairings remain withheld.
- Added Garden District Ceviche, Corn Ribs, Cajun Crab Hushpuppies, Salmon Tartare au Citron, Roasted Peach Salad, Frenchmen Fried Oysters, Voodoo Krewe Snapper, and Holy Sunday.
- Moved pairings away from the unlisted Stuffed Mac & Cheese, Shrimp & Grits and old NOLA-remoulade Fried Oysters recipes. Their historical dish links resolve to separate current dishes, whose ingredients are shown explicitly.
- Removed molasses from cornbread pairing reasons. Watermelon Salad remains a name-only brunch side; the old full-salad dressing is not asserted for the current side.
- Deepened the interface to velvet purple, darkened the card and profile surfaces, and retained bright gold/green focus and selection accents.

Current totals: **359 stored drinks, 358 visible profiles, 696 suggestions across 347 paired profiles, and 41 active dishes**. Three historical dishes remain in the data but are excluded from the active picker. Eleven unresolved drink identities/flights remain unpaired. The September 6 figures below describe the earlier review, not these current totals.

New cocktail notes remain ingredient-based expectations, with no invented finished ABV. Ceviche uses the menu's unspecified fresh catch; no fish species is invented. The menu's ambiguous ingredient terms (orchard citrus, citrus sherbet and aloe liqueur) remain qualified. Pairings remain editorial suggestions.

## Scope and limitations

The [Palm Beach Gardens location page](https://voodoobayou.com/palmbeachgardens/) linked its menu control to the [retrieved restaurant menu](https://voodoobayou.com/menu/). That location-linked page is the venue source used for this revision.

The separate [PBG menu endpoint](https://voodoobayou.com/voodoo-bayou-pbg-menu/), linked from the site's menu index, could not be retrieved. Large linked menu PDFs were not all retrievable either. Consequently, this audit **does not certify that the entire current PBG menu is unchanged**, that every live offering is included, or that a listed bottle is in stock. It reconciles the existing catalog against the accessible, location-linked page.

The comparison is with the previous repository catalog, not a dated, independently archived restaurant menu. A newly added catalog record is not proof of a recent restaurant menu change. Six entries were not found on the retrieved page and remain as clearly marked references, not confirmed discontinuations.

## Evidence rules

1. Venue text establishes a listing or ingredient list; it does not establish exact bottle release, recipe measures, dilution, vintage, or firsthand tasting.
2. Linked producer/product pages establish reference product facts. Named merchant and published tasting references supplement sensory descriptions where necessary. The catalog includes 313 distinct source URLs; source count is not a quality score.
3. Each record identifies source type, date, and support scope. A venue link plus a product link is not two independent confirmations of a flavor. Source quality and specificity vary between records.
4. Flavor, body, and finish are qualitative reference descriptions. They are not measured flavor intensities or a tasting of the venue pour. House cocktail descriptions are explicitly ingredient-based expectations.
5. Numeric bottle strength is labeled as a reference bottling. Batch-dependent or unresolved expressions require a label check. Wines without a confirmed venue vintage and house cocktails without measures do not receive invented numeric ABVs. Spirit ABV is never substituted for finished cocktail ABV.
6. Unresolved identities receive low confidence and conditional wording. No record is elevated to high confidence merely because it is listed on a menu.
7. Prior research, tasting, strength, and pairing values remain under `sourceRecord` for provenance. Superseded claims are not active facts and should not be republished from that archive.

## Coverage

| Measure | Result |
| --- | ---: |
| Previously stored records | 338 |
| Newly added records | 15 |
| Records reviewed and stored | 353 |
| Distinct profiles shown | 352 |
| Visible profiles with pairing suggestions | 341 |
| Suggestions shown | 682 |
| Named food-menu dishes represented | 36 |
| Profiles with pairings withheld | 11 |
| Records not found on the retrieved menu | 6 |

The raw data contains 684 pairings because it preserves the duplicate record. The interface suppresses that duplicate and maps its old deep link/favorite to the canonical Milam & Greene rye profile.

### Additions to the catalog

Eric Louis Pinot Noir; The Big Lebowski; Grasshopper; Hooo Lawd; Shakey's Cajun Bloody Mary; Breakfast Old Fashioned; Bellini; Aperol Spritz; Mimosa; Boujie Mimosa; Endless Bloody Mary; Happy Hour Margarita; Old Fashioned; Red Bull Watermelon; High West American Prairie Bourbon.

Names such as Endless Bloody Mary represent the menu listing, not a known serving measure or standardized strength. Brunch/happy-hour variants are not silently treated as identical to a fully specified house recipe.

### Retained but not found on the retrieved menu

Membership Flight, Private Barrel Flight, Pappy Flight, Plymouth Gin, Plymouth Sloe Gin, and Blanton's Private Barrel Old Fashioned. A general monthly flight offering does not establish the contents of the three named historical flights.

## Material corrections

| Record / group | Revision |
| --- | --- |
| Heaven Hill Heritage Collection 20 Year | Corrected bourbon to the producer's 2023 corn-whiskey release; legacy ID retained. |
| Kavalan expressions | Removed bourbon classification; treated as Taiwanese single malt. |
| Buffalo Trace “Rye” | Distinguished rye-recipe bourbon from straight rye; exact identity unresolved. |
| Suntory “Toki Harmony” | Did not collapse Toki and Hibiki Japanese Harmony into one identified bottle. |
| Macallan 12 and unspecified private/limited selections | Kept release-dependent flavor and strength claims conditional; withheld pairings where the identity is too broad. |
| Milam & Greene rye duplicate | One visible profile, with aliases and legacy-ID mapping. |
| Wine vintages and blends | Removed unsupported fixed ABV and over-specific vintage/blend assumptions; appellation/product mismatches are caveated. |
| Thomas Schmitt Riesling | Did not assume the unspecified listing is a Kabinett bottling. |
| Bud Light, Golden Monkey, Stella Artois, Corona Light | Separated producer reference ABV from conflicting menu values; venue packaging remains uninspected. |
| Voodoo Child | Ingredient-led citrus, fruit, cinnamon, whiskey, and egg-white structure; charcoal is not treated as evidence of smoky flavor. |
| Ghost Tequila | Kept the expression conditional rather than asserting a spicy formulation for an unspecified listing. |

Record-level source links and limitations are available in the app under **Accuracy & sources** and in each record's `research` object. For example, the corn-whiskey correction is supported by [Heaven Hill's release announcement](https://blog.heavenhilldistillery.com/detail.php?post_name=heaven-hill-heritage-collections-latest-release).

## Food pairing method

The 36 dishes in `data/food.json` are selected from the retrieved [Voodoo Bayou menu](https://voodoobayou.com/menu/), including dinner, desserts, and selected brunch dishes. This is a pairing roster, not a claim to reproduce every food item. Dish components and service labels are stored alongside the source URL.

Pairings are **editorial suggestions, not restaurant endorsements or tested tasting results**. Reasons connect the reference drink's fruit, acidity, spice, roast, texture, or barrel character to named dish components. They do not imply that alcohol neutralizes chile heat or that a drink is suitable for a dietary restriction. Recipes and availability can change; the restaurant should confirm ingredients and allergens.

Pairings are withheld for Buffalo Trace wheated bourbon, Four Roses Private Selection, Bardstown Cabernet-finished bourbon, Westland Garryana, Macallan 12, Suntory “Toki Harmony,” Buffalo Trace “Rye,” Very Olde St. Nick rye, and the three unresolved flights. Other conditional product references carry a conditional-pairing notice.

## Validation and remaining checks

Automated validation checks both catalog copies, unique IDs and duplicate targets, every record's evidence fields, all dish references, ABV qualification, search/filter behavior, local-storage recovery, and simulated offline routing/cache isolation. JavaScript syntax and whitespace checks are also run.

No browser-rendered visual review, touch-device test, screen-reader session, or installed service-worker upgrade test was performed. No direct restaurant confirmation, bottle-label inspection, or firsthand tasting was performed. This branch is a reviewable research and implementation revision, not a certification of restaurant inventory or a live deployment.

## December 22 recursive review · wave 1

Six individual profiles received new evidence and corrected tasting and pairing descriptions: Belle Glos Clark & Telephone (winery's 2018 sheet), Sterling Vintner's Collection Merlot (2022 blind tasting with a separate 2021 comparator), Altos del Plata Malbec (2012 importer sheet and distinct 2014 branded reference), Opera Prima Brut (producer's Brut sheet), Boneshaker Zinfandel (2021 branded sheet hosted by distributor), and Three Finger Jack East Side Ridge Cabernet Sauvignon (2020 distributor sheet plus 2016 producer release). The [per-record ledger](audits/recursive-review.json) records source scope and prior/after values.

New review coverage: 6 of 359 stored records (6 distinct profiles); remaining 353. None of the new sources confirms the restaurant's actual vintage/cuvée, bottle strength, or stock. No house menu/dish facts were reverified by this wine review, and no numeric wine ABV was assigned. Flavor notes are readable without repeating caveats before every descriptor; scope remains visible in the profile level and research. Pairings remain conditional editorial suggestions. The October report remains historical baseline coverage.

## December 23 recursive review · wave 2

Five additional spirits: Iron Smoke 80-proof bourbon, Widow Jane Lucky Thirteen, Cynar 70 Proof, Corazón Single Estate Blanco, and Ghost Blanco (conditional reference for the unspecified menu listing). The ledger now covers 11 stored records, 348 remaining. Iron Smoke's reference includes fuller aroma and palate plus applewood on the finish; Widow Jane's specific 2023 release has toasted grain, pecan and grapefruit notes with drying oak; Campari's Cynar 70 comparison restores the dried fruit/caramel finish. The Corazón producer confirms previous sensory stages; the direct Ghost Blanco page resolves the contradictory unflavored-Blanco caveat without identifying the venue pour. All sources and past/new fields are in [the audit ledger](audits/recursive-review.json). Venue expressions, batches, pairings and menu availability are not firsthand verified. Existing dish destinations and numeric-strength qualifications remain unchanged. Distinct low-confidence count: 31.

## December 23 · full spirits audit completed

Direct item-level audit now covers all **265 stored whiskey and spirit records (264 distinct)**, plus six wines. Outcomes for spirits: **126 corrected, 128 verified against a scoped reference, 1 partial and 10 unresolved**. The ledger preserves the prior and revised tasting, research, pairings, tags, strength and source links for the new 260-record pass. Earlier source history is retained; no actual venue bottle was inspected. Unresolved profiles retain their exact outstanding label, barrel or flight-composition question. No recipes or ingredients were inferred from sensory descriptors. Pairings remain untested and existing menu item destinations preserved.

Numeric reference strength corrections: James E. Pepper 1776 bourbon and straight rye are 100 proof in current producer references (the sherry-finished rye is distinct); Old Charter Chinkapin Oak is 93 proof; WhistlePig PiggyBack's 96.56 proof mathematically corresponds to 48.28% ABV. Luxardo Amaretto has both 24% and 28% documented versions, so venue label required instead of assuming one. This does not certify the bottles at the restaurant. Many previously thin profiles now include source-supported aroma, palate, finish or texture; uncertainty is displayed at profile level.

The [individual ledger](audits/recursive-review.json) is the source of coverage. Remaining 88 records are outside whiskey and spirits; six wines were audited earlier. Preserve the current working branch and use the next scheduled cycle for remaining profiles before general improvements.
