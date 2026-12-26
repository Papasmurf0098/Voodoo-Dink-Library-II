# Exact cocktail service rates implementation plan
> Execute test-first on the isolated candidate based on 540; no new UI navigation or source catalog changes.

Goal: a server checking a named drink can see its published program price without opening the generic chart; the exact section cards show their two different categories without conflating prices or asserting venue stock. Use the directly retrieved official HTML 2026-12-26, Happy Hour two headings and Bourbon Bash exact Black Magic listing. Fortunate Son appears under the $9.50 program heading despite its style; this is a price heading, not a drink style claim.

- Red test: exact five $8.50 and three $9.50, single $5 Monday named cocktail, null for group-only/unknown/duplicate/historical IDs; all logical section memberships unchanged. Guard against prototype keys.
- Red test: in exact Happy Hour card section show rate and date only; Monday card shows only its own rate; normal or changed scope no card-rate clutter; direct profiles show respective dated section rates inline with existing service-window note, preserving source link and context; Black Magic shows both separate prices and windows.
- Implement one exact-key lookup in catalog using existing program eligibility; re-use chart row rates; keep group context only and ensure no price guarantee. Render within existing card preview and service note; retain filters, sort, route, storage, primary records. Use existing relative text wrap styles.
- Verify targeted NY/UTC tests, update older no-price guard to assert exact new data while retaining non-program case, run full dual-time-zone CI and release hashes before merge; actual narrow UI after deployment. Record evidence mapping and decisions in dated ledger. No user data, no venue POS claim.
