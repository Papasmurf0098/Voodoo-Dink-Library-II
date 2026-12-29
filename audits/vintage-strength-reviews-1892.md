# Independent vintage strength references · candidate 1892

Four additional wines have directly documented historical alcohol percentages in the original dated blind-tasting publication (Wine Enthusiast Buying Guide). These values are reported for exact 750 mL review samples, not a claimed lab assay, winery product specification, serving strength, or confirmation of the venue bottle.

| Existing profile | Exact reviewed sample | Publication |
|---|---|---|
| Far Niente Chardonnay | 2020 Estate Chardonnay, Napa Valley · 14.3% | [July 1, 2022](https://www.wineenthusiast.com/buying-guide/far-niente-2020-estate-chardonnay-napa-valley/) |
| Belle Glos Clark & Telephone Pinot Noir | 2018 Santa Maria Valley · 14.7% | [October 1, 2020](https://www.wineenthusiast.com/buying-guide/belle-glos-2018-clark-telephone-pinot-noir-santa-maria-valley/) |
| Sterling Vintner's Collection Merlot | 2022 California · 14.5% | [July 1, 2025](https://www.wineenthusiast.com/buying-guide/sterling-2022-vintners-collection-merlot-california/) |
| Fleurs de Prairie Rosé | 2024 Languedoc · 12.5% | [July 1, 2025](https://www.wineenthusiast.com/buying-guide/fleurs-de-prairie-2024-rose-languedoc/) |

Every original review Alcohol, bottle size and issue date field was opened on 2026-12-29; current numeric venue fields and prior twelve vintage refs remain unchanged. Labels explicitly distinguish review sample and independent-review authority in direct strength answer, detailed reader and label checklist. Belle Glos's separately dated 2023 review remains separate. No numeric ranking, proof inference, practice, price or tasting change. Darioush 2022 winery PDF omits an alcohol value and a review does not explicitly identify Signature, so no addition. Caymus 2022 official tasting notes and Belle Glos 2018 winery sheet do not state ABV; retail listings not used. No evidence obtained for 2024 Whispering Angel, and no guesses.

CI round 1891 Node 24 shard 1 found a legacy test that assumed Meiomi had no strength-source shortcut. Reproduced locally; now the test still checks no derived proof for each original fixture, checks the new Meiomi scoped reader and absence of numeric venue value, and adds Darioush as an unsupported vintage fixture. All 17 vintage-focused tests and the three legacy strength-source tests passed in each required time zone; guide contracts and release hashes passed. Full candidate CI required before merge.

Node 22 shard 3 additionally found that legacy named-answer test expected zero numeric text for Meiomi. It now tests unsupported Darioush and retains Meiomi with its new exact documented-vintage number, one occurrence, scope/label qualification and no proof. All three focused preview tests pass in both time zones. The older compact answer, focused strength detour and named proof suites also pass (seven UTC tests); no underlying control changed. Full candidate CI still required.
