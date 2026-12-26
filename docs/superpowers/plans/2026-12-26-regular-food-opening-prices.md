# Regular food menu daypart prices — revisions 586–590

The venue's current HTML lists different lunch and dinner amounts for 11 of 15 exact starters, salads and Gumbo Ya Ya. Keep 30 placements as separate source-dated references without changing the primary menu, recipe, pairing, route or storage. No assumption about portion except 8 wings and small/large gumbo; no transfer to Happy Hour cups, Tuesday wings, brunch, or You Pick 2.

1. Unit coverage verifies exact IDs, 30 placements, service and source guard; negative cases include historical/unlisted and unknown/malformed records. Keep existing special lookup helper unchanged.
2. Add independent regular helper in catalog; only exact Lunch or Dinner yields a row price. Any service ordinary search, special programs, Brunch or Dessert do not get a regular row price. Keep source and compact rate styling shared but label normal meal price, not special. Detect stale rendered regular service on click, preserving lookup context and focus across daypart/filter switches.
3. Selected dish context shows both sourced daypart rates, grouped only where same price; exact portion and one source, not confirmation of current service. No replacement of existing special notes, no price on drink cards.
4. Test same-ID lunch→dinner→Any→HH, explicit typed specials, different daypart and portion, selected direct dish, ordinary no price, route and focus recovery. Run full checks both zones, release hashes, exact Pages and actual narrow doubled-text layout; record measured source coverage from 0 to 30 daypart placements.
