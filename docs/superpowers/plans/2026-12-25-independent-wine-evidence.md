# Next five wine evidence implementation plan

Goal: improve independent tasting coverage for five previously unrepresented menu wine identities, without transferring reference vintage, market, ABV or appellation to actual venue bottles.

- Opera Prima Brut: London Wine Competition 2026, exact Charmat non-vintage entry J. García Carrión Spain; field-level tasting only, no sample ABV or day. Floral nose, apple and mousse palate, dry autolytic ending. Do not borrow neighboring Cava or flavored entries.
- Silver Oak Alexander Valley: Napa Wine Project, 2022 vintage reviewed at release mid-2026 (exact day and ABV not stated); red fruit, tobacco and savory/herbal acid/tannin finish. Not Napa Valley or other vintages (same article).
- Orin Swift Mannequin: exact 2023 California vintage Owen Bargreen Sept 23 2025 review. Explicit palate rich/smooth, pear, brioche and honeydew; no nose, finish or ABV given. Use primary named reviewer page, not paywalled republished Decanter excerpt.
- The Seeker: Wine Enthusiast 2020 Vin de France, published November 1 2022, 12.5% reference; specific blueberry/candied-fruit aroma, plum/cherry and rounded tannins palate. The 2021 review winds up with largely unstaged notes, so retain stronger 2020 staged sample explicitly historical; no finish.
- Barone Fini: Marnie Old, Philadelphia Inquirer Aug 28 2025, exact Valdadige DOC sample 12.5%, vintage and exact tasting date not stated; palate only, crisp Asian pear and Fuji apple with mineral edge. Not Alto Adige; venue identity still unresolved.

Write red tests for exact identities/row stages/scope; add review table and JSON ledger; append 151→156 additive cohort, explicit exact stage/query/dish roster; preserve old objects, both catalog copies, food and flavor audit byte-exact. Test new/stage/old round recovery, full NY and UTC; exact GitHub tree and CI, actual deployed browser verification. No marketing, venue stock, food or allergy claims.
