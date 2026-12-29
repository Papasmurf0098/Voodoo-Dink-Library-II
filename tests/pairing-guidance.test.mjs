import {EXPECTED_PAIRING_COUNT,EXPECTED_EDITORIAL_PAIRING_COUNT,EXPECTED_GENERIC_ONLY_COUNT} from './pairing-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { pairingGuidance, profileGuidance } from '../js/pairing-guidance.js';
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const { entries } = read('../data/drinks.json');
const report = read('../data/flavor-audit.json');
const reviewDates = new Map(read('../audits/recursive-review.json').reviews.map(row=>[row.id,row.checkedAt]));
const get = (id) => entries.find((entry) => entry.id === id);

test('audit accounts for every record without claiming fresh verification of inherited evidence', () => {
  assert.equal(report.profiles.length, entries.length);
  assert.equal(new Set(report.profiles.map((entry) => entry.id)).size, entries.length);
  assert.equal(report.counts.evaluatedRecords, entries.length);
  assert.equal(Object.values(report.counts.evidenceStatuses).reduce((sum, count) => sum + count, 0), entries.length);
  assert.ok(Object.keys(report.counts.evidenceStatuses).length > 1, 'source evidence and unresolved cases remain distinguished');
  for (const row of report.profiles) {
    const entry = get(row.id);
    assert.equal(entry.research.flavorCheck.checkedAt, reviewDates.get(entry.id) ?? '2026-10-03');
    assert.equal(row.flavorEvidence, entry.research.flavorCheck.status);
    assert.equal(row.pairingCount, entry.pairings.restaurant.length);
    assert.equal(row.pairingCautionCount, entry.pairings.restaurant.reduce((sum, pair) => sum + pairingGuidance(entry, pair).length, 0));
    if (row.flavorEvidence === 'inherited-evidence-not-reverified') assert.ok(row.openQuestions.some((gap) => /re-verification/.test(gap)));
  }
});

test('category evidence covers each record once and recipe corrections stay explicit', () => {
  const categories = ['bourbon', 'whiskey', 'spirits', 'wine', 'cocktails', 'other'];
  const reviewed = categories.flatMap(category => {
    const evidence = read(`../audits/2026-10-03/${category}-review.json`);
    return Array.isArray(evidence) ? evidence : evidence.entries || evidence.records || evidence.profiles;
  });
  const ledger = read('../audits/recursive-review.json');
  const added = new Set(ledger.reviews.filter(row=>row.outcome==='added').map(row=>row.id));
  const baseline = entries.filter(entry=>!added.has(entry.id));
  assert.equal(reviewed.length, ledger.baselineRecords);
  assert.equal(baseline.length, ledger.baselineRecords);
  assert.deepEqual(new Set(reviewed.map(row => row.id)), new Set(baseline.map(entry => entry.id)));
  assert.equal(added.size + baseline.length, entries.length);
  assert.ok(!get('lavender-love').ingredients.includes('edible rose'));
  assert.ok(get('pimp-chalice').ingredients.some(ingredient => /yuzu/i.test(ingredient)));
  assert.ok(!get('pimp-chalice').ingredients.some(ingredient => /bergamot/i.test(ingredient)));
  const food = read('../data/food.json');
  const corn = food.dishes.find(dish => dish.id === 'corn-ribs');
  assert.match(corn.components, /vinegar.*Parmesan/);
  assert.ok(corn.menuHistory.some(row => /cheddar/.test(row.components)));
  for (const entry of entries) for (const pair of entry.pairings.restaurant) {
    if (pair.dishId === 'corn-ribs') assert.doesNotMatch(pair.reason, /cheddar|crema|pork|chipotle/i);
  }
});

test('pairing guidance distinguishes alcohol, hop heat, dessert sweetness and delicate dishes', () => {
  const beer = get('funky-buddha-hop-gun');
  assert.match(pairingGuidance(beer, { dishId: 'wings' }).join(' '), /Hop bitterness/);
  assert.doesNotMatch(pairingGuidance(beer, { dishId: 'corn-ribs' }).join(' '), /chile/);
  const whiskey = get('balcones-texas-pot-still-bourbon');
  assert.match(pairingGuidance(whiskey, { dishId: 'chocolate' }).join(' '), /do not establish sugar/);
  assert.match(pairingGuidance(whiskey, { dishId: 'pear' }).join(' '), /overpower/);
  assert.match(pairingGuidance(get('chopin-potato-vodka'), { dishId: 'eggs', conditional: true }).join(' '), /Confirm the bottle/);
  for (const entry of entries.filter((entry) => ['Water', 'Mocktail', 'Soft Drink'].includes(entry.family))) {
    assert.doesNotMatch(pairingGuidance(entry, { dishId: 'corn-ribs' }).join(' '), /Alcohol may|Hop bitterness/);
  }
  assert.equal(profileGuidance({ pairings: { restaurant: [] } }), '');
});

test('corrected tasting and pairing claims do not regress', () => {
  assert.ok(!get('chopin-potato-vodka').tasting.flavor.includes('gentle grain'));
  assert.match(get('verdita').tasting.aroma.join(' '), /juniper|gin botanicals/i);
  for (const id of ['gris-gris-rita', 'jameoretto-sour']) assert.ok(get(id).tasting.flavor.includes('botanical citrus and spice'));
  for (const entry of entries) for (const pair of entry.pairings.restaurant) {
    assert.doesNotMatch(pair.reason, /honey butter and honey butter|its drier finish|its lighter tannin profile/);
  }
  for (const id of ['meiomi', 'belle-glos-clark-telephone']) assert.ok(get(id).pairings.restaurant.some((pair) => pair.dishId === 'roast-chicken'));
  assert.equal(entries.filter((entry) => !entry.duplicateOf && !entry.pairings.restaurant.length).length, 11);
});

test('dish starting examples diversify actual listed, source-backed pairings without ranking or duplicate reasons',async()=>{
  const {pairingExamples}=await import('../js/pairing-guidance.js');
  const distinct=entries.filter(e=>!e.duplicateOf);
  const examples=pairingExamples(distinct,'roast-chicken');
  assert.equal(examples.length,5);
  assert.deepEqual(new Set(examples.map(x=>x.style)),new Set(['Non-alcoholic menu option','Wine','Beer / ready-to-drink','Cocktail','Whiskey / spirit']));
  assert.equal(new Set(examples.map(x=>x.pair.reason)).size,5);
  for(const {entry,pair} of examples){
    assert.equal(entry.menu.status,'listed');
    assert.ok(['High','Medium'].includes(entry.research.confidence));
    assert.doesNotMatch(entry.research.flavorCheck.status,/unresolved|partial/i);
    assert.equal(pair,entry.pairings.restaurant.find(x=>x.dishId==='roast-chicken'));
  }
  const whiskey=pairingExamples(distinct.filter(e=>e.family==='Whiskey'),'roast-chicken');
  assert.equal(whiskey.length,5);
  assert.equal(new Set(whiskey.map(x=>x.pair.reason)).size,5);
  assert.ok(whiskey.every(x=>x.entry.family==='Whiskey'));
  assert.ok(new Set(whiskey.map(x=>x.entry.category)).size>1);
  assert.equal(pairingExamples(distinct,'gumbo').length,3);
  assert.equal(pairingExamples(distinct,'unknown').length,0);
  assert.deepEqual(pairingExamples([...distinct].reverse(),'roast-chicken').map(x=>x.entry.id),examples.map(x=>x.entry.id));
});

test('dish example shortlist does not fill a diverse selection with repeated same-category alternatives',async()=>{
  const {pairingExamples}=await import('../js/pairing-guidance.js');
  const picks=pairingExamples(entries,'redfish');
  assert.ok(picks.some(x=>x.entry.family==='Wine'));
  assert.ok(picks.some(x=>x.entry.family==='Beer'));
  assert.ok(picks.filter(x=>x.entry.category==='Gin').length<=2);
});

test('added dish suggestions preserve the exact original audit relationships and have independent editorial evidence',()=>{
  const expansion=read('../audits/pairing-expansion-2026-12-23.json');
  const ledger=read('../audits/recursive-review.json');
  const baseline=new Map(ledger.reviews.map(row=>[row.id,row.after.pairings.restaurant]));
  const wave2=read('../audits/pairing-expansion-2026-12-23-wave2.json');
  const wave3=read('../audits/pairing-expansion-2026-12-24-rockefeller.json');
  const wave4=read('../audits/pairing-expansion-2026-12-25-entrees.json');
  const wave5=read('../audits/pairing-expansion-2026-12-25-brunch.json');
  const wave6=read('../audits/pairing-expansion-2026-12-25-seasonal.json');
  const wave7=read('../audits/pairing-expansion-2026-12-25-prime-rib.json');
  const wave8=read('../audits/pairing-expansion-2026-12-25-lunch-specials.json');
  const wave9=read('../audits/pairing-expansion-2026-12-25-charred-side.json');
  const wave10=read('../audits/pairing-expansion-2026-12-25-regular-sides.json');
  const wave11=read('../audits/pairing-expansion-2026-12-25-wings-collards.json');
  const wave12=read('../audits/pairing-expansion-2026-12-25-red-beans.json');
  const wave13=read('../audits/pairing-expansion-2026-12-25-last-sides.json');
  assert.equal(createHash('sha256').update(readFileSync(new URL('../audits/pairing-expansion-2026-12-23.json',import.meta.url))).digest('hex'),'9ed782555ae6a168fa63c95b8068db75586f18c3ec9b53a8f3ad1c888cd6b234');
  const wave14=read('../audits/pairing-expansion-2026-12-26-nonalcoholic.json');
  const wave15=read('../audits/pairing-expansion-2026-12-26-remaining-na.json');
  const newPairs=entries.flatMap(entry=>entry.pairings.restaurant.filter(pair=>pair.editorialReview).map(pair=>({drinkId:entry.id,pair})));
  assert.equal(expansion.baselinePairings,696);
  assert.equal(expansion.addedPairings,10);
  assert.equal(wave2.baselinePairings,706);
  assert.equal(wave2.addedPairings,10);
  assert.equal(wave2.activePairings,716);
  assert.equal(wave3.baselinePairings,716);
  assert.equal(wave3.addedPairings,2);
  assert.equal(wave3.activePairings,718);
  assert.equal(wave4.baselinePairings,718);
  assert.equal(wave4.addedPairings,31);
  assert.equal(wave4.activePairings,749);
  assert.equal(wave5.baselinePairings,749);
  assert.equal(wave5.addedPairings,25);
  assert.equal(wave5.activePairings,774);
  assert.equal(wave6.baselinePairings,774);assert.equal(wave6.addedPairings,2);assert.equal(wave6.activePairings,776);
  assert.equal(wave7.baselinePairings,776);assert.equal(wave7.addedPairings,5);assert.equal(wave7.activePairings,781);
  assert.equal(wave8.baselinePairings,781);assert.equal(wave8.addedPairings,10);assert.equal(wave8.activePairings,791);
  assert.equal(wave9.baselinePairings,791);assert.equal(wave9.addedPairings,5);assert.equal(wave9.activePairings,796);
  assert.equal(wave10.baselinePairings,796);assert.equal(wave10.addedPairings,6);assert.equal(wave10.activePairings,802);
  assert.equal(wave11.baselinePairings,802);assert.equal(wave11.addedPairings,8);assert.equal(wave11.activePairings,810);
  assert.equal(wave12.baselinePairings,810);assert.equal(wave12.addedPairings,3);assert.equal(wave12.activePairings,813);
  assert.equal(wave13.baselinePairings,813);assert.equal(wave13.addedPairings,4);assert.equal(wave13.activePairings,817);
  assert.equal(wave14.baselinePairings,817);assert.equal(wave14.addedPairings,16);assert.equal(wave14.activePairings,833);
  assert.equal(wave15.baselinePairings,833);assert.equal(wave15.addedPairings,5);assert.equal(wave15.activePairings,838);
  assert.equal(report.counts.pairings,EXPECTED_PAIRING_COUNT);
  assert.equal(newPairs.length,EXPECTED_EDITORIAL_PAIRING_COUNT);
  // Original relationships are immutable except an explicitly reviewed,
  // independently checked before/after ledger. Verify BOTH exact objects
  // and reconstruct the full original baseline; no unledgered changes pass.
  const fried=read('../audits/fried-oyster-pairing-review-2026-12-29.json'),raw=read('../audits/raw-oyster-pairing-review-2026-12-29.json'),wood=read('../audits/wood-oyster-pairing-review-2026-12-29.json'),filet=read('../audits/filet-bourbon-pairing-review-2026-12-29.json'),ribeye=read('../audits/ribeye-whiskey-pairing-review-2026-12-29.json'),ceviche=read('../audits/ceviche-tequila-pairing-review-2026-12-29.json'),cevicheGin=read('../audits/ceviche-gin-pairing-review-2026-12-29.json'),cevicheFinal=read('../audits/ceviche-tequila-completion-2026-12-29.json'),cevicheGinWine=read('../audits/ceviche-gin-wine-completion-2026-12-29.json'),cevicheCocktail=read('../audits/ceviche-cocktail-completion-2026-12-29.json'),roastWine=read('../audits/roast-chicken-wine-review-2026-12-29.json'),roastDrinks=read('../audits/roast-chicken-drink-review-2026-12-29.json'),roastWhiskey=read('../audits/roast-chicken-whiskey-review-2026-12-29.json'),gatorDrinks=read('../audits/gator-cocktail-beer-review-2026-12-29.json'),gatorRum=read('../audits/gator-rum-margarita-review-2026-12-29.json'),gatorTequila1=read('../audits/gator-tequila-first-review-2026-12-29.json'),gatorTequila2=read('../audits/gator-tequila-completion-review-2026-12-29.json'),gatorNA=read('../audits/gator-nonalcoholic-completion-2026-12-29.json'),peach=read('../audits/roasted-peach-rum-drink-review-2026-12-29.json'),peachFinal=read('../audits/roasted-peach-drink-completion-2026-12-29.json'),burgerWine=read('../audits/smash-burger-wine-review-2026-12-29.json'),burgerWineFinal=read('../audits/smash-burger-wine-completion-2026-12-29.json'),burgerFinal=read('../audits/smash-burger-drink-completion-2026-12-29.json'),redfishGin=read('../audits/redfish-gin-review-2026-12-29.json'),redfishFinal=read('../audits/redfish-wine-beer-completion-2026-12-29.json'),pearBourbon=read('../audits/pear-bourbon-drink-review-2026-12-29.json'),pearWhiskey=read('../audits/pear-whiskey-review-2026-12-29.json'),pearFinal=read('../audits/pear-pairing-completion-2026-12-29.json'),chickenBiscuit=read('../audits/chicken-biscuit-pairing-completion-2026-12-29.json'),snapper=read('../audits/snapper-pairing-completion-2026-12-29.json'),salmonFinal=read('../audits/creole-salmon-pairing-completion-2026-12-29.json'),crabVodka=read('../audits/crab-cake-vodka-review-2026-12-29.json'),crabFinal=read('../audits/crab-cake-pairing-completion-2026-12-29.json'),wingsFinal=read('../audits/wings-whiskey-pairing-completion-2026-12-29.json'),eggsVodka=read('../audits/deviled-eggs-vodka-review-2026-12-29.json'),eggsFinal=read('../audits/deviled-eggs-pairing-completion-2026-12-29.json'),mushroomFinal=read('../audits/mushroom-pairing-completion-2026-12-29.json'),tomatoFinal=read('../audits/fried-tomato-pairing-completion-2026-12-29.json'),beignetsFinal=read('../audits/beignets-pairing-completion-2026-12-29.json'),brunchFinal=read('../audits/brunch-pairing-completion-2026-12-29.json'),smallFinal=read('../audits/small-dish-pairing-completion-2026-12-29.json'),smallRemaining=read('../audits/small-dish-pairing-final-2026-12-29.json'),filetFinal=read('../audits/filet-pairing-completion-2026-12-29.json'),ribeyeWine=read('../audits/ribeye-wine-completion-2026-12-29.json'),ribeyeFinal=read('../audits/ribeye-pairing-completion-2026-12-29.json'),dateFinal=read('../audits/date-cake-pairing-completion-2026-12-29.json'),elvisFinal=read('../audits/elvis-pairing-completion-2026-12-29.json'),midnightWhiskey=read('../audits/midnight-whiskey-pairing-review-2026-12-29.json'),midnightFinal=read('../audits/midnight-pairing-completion-2026-12-29.json'),wafflesBourbon=read('../audits/waffles-bourbon-pairing-review-2026-12-29.json'),wafflesWorld=read('../audits/waffles-world-whiskey-pairing-review-2026-12-29.json'),wafflesWhiskeyFinal=read('../audits/waffles-final-whiskey-pairing-review-2026-12-29.json'),wafflesFinal=read('../audits/waffles-pairing-completion-2026-12-29.json'),cornTequila=read('../audits/cornbread-tequila-pairing-review-2026-12-29.json'),cornDrinks=read('../audits/cornbread-drinks-pairing-review-2026-12-29.json'),cornWhiskey=read('../audits/cornbread-whiskey-pairing-review-2026-12-29.json'),cornWorldRye=read('../audits/cornbread-world-rye-pairing-review-2026-12-29.json'),cornRye=read('../audits/cornbread-rye-pairing-review-2026-12-29.json'),cornFinal=read('../audits/cornbread-pairing-completion-2026-12-29.json'),roastTequila=read('../audits/roast-chicken-tequila-pairing-review-2026-12-29.json'),roastRumGin=read('../audits/roast-chicken-rum-gin-pairing-review-2026-12-29.json'),roastWhiskey2=read('../audits/roast-chicken-whiskey-pairing-review-2026-12-29.json'),roastWhiskey3=read('../audits/roast-chicken-whiskey-next-pairing-review-2026-12-29.json'),roastWorld=read('../audits/roast-chicken-world-whiskey-pairing-review-2026-12-29.json'),roastRye=read('../audits/roast-chicken-rye-pairing-review-2026-12-29.json'),roastRyeNext=read('../audits/roast-chicken-rye-next-pairing-review-2026-12-29.json'),roastBourbon=read('../audits/roast-chicken-bourbon-pairing-review-2026-12-29.json'),roastFinal=read('../audits/roast-chicken-pairing-completion-2026-12-29.json');
  assert.equal(fried.items.length,11);assert.equal(raw.items.length,5);assert.equal(wood.items.length,5);assert.equal(filet.items.length,6);assert.equal(ribeye.items.length,6);assert.equal(ceviche.items.length,6);assert.equal(cevicheGin.items.length,6);assert.equal(cevicheFinal.items.length,6);assert.equal(cevicheGinWine.items.length,5);assert.equal(cevicheCocktail.items.length,5);assert.equal(roastWine.items.length,5);assert.equal(roastDrinks.items.length,5);assert.equal(roastWhiskey.items.length,5);assert.equal(gatorDrinks.items.length,7);assert.equal(gatorRum.items.length,5);assert.equal(gatorTequila1.items.length,6);assert.equal(gatorTequila2.items.length,6);assert.equal(gatorNA.items.length,3);assert.equal(peach.items.length,7);assert.equal(peachFinal.items.length,7);assert.equal(burgerWine.items.length,5);assert.equal(burgerWineFinal.items.length,7);assert.equal(burgerFinal.items.length,8);assert.equal(redfishGin.items.length,10);assert.equal(redfishFinal.items.length,3);assert.equal(pearBourbon.items.length,9);assert.equal(pearWhiskey.items.length,10);assert.equal(pearFinal.items.length,10);assert.equal(chickenBiscuit.items.length,10);assert.equal(snapper.items.length,9);assert.equal(salmonFinal.items.length,6);assert.equal(crabVodka.items.length,9);assert.equal(crabFinal.items.length,8);assert.equal(wingsFinal.items.length,7);assert.equal(eggsVodka.items.length,9);assert.equal(eggsFinal.items.length,10);assert.equal(mushroomFinal.items.length,6);assert.equal(tomatoFinal.items.length,6);assert.equal(beignetsFinal.items.length,7);assert.equal(brunchFinal.items.length,11);assert.equal(smallFinal.items.length,6);assert.equal(smallRemaining.items.length,6);assert.equal(filetFinal.items.length,17);assert.equal(ribeyeWine.items.length,12);assert.equal(ribeyeFinal.items.length,14);assert.equal(dateFinal.items.length,15);assert.equal(elvisFinal.items.length,20);assert.equal(midnightWhiskey.items.length,10);assert.equal(midnightFinal.items.length,18);assert.equal(wafflesBourbon.items.length,15);assert.equal(wafflesWorld.items.length,17);assert.equal(wafflesWhiskeyFinal.items.length,17);assert.equal(wafflesFinal.items.length,7);assert.equal(cornTequila.items.length,19);assert.equal(cornDrinks.items.length,5);assert.equal(cornWhiskey.items.length,18);assert.equal(cornWorldRye.items.length,18);assert.equal(cornRye.items.length,18);assert.equal(cornFinal.items.length,20);assert.equal(roastTequila.items.length,19);assert.equal(roastRumGin.items.length,12);assert.equal(roastWhiskey2.items.length,18);assert.equal(roastWhiskey3.items.length,18);assert.equal(roastWorld.items.length,18);assert.equal(roastRye.items.length,18);assert.equal(roastRyeNext.items.length,18);assert.equal(roastBourbon.items.length,14);assert.equal(roastFinal.items.length,14);
  const refinements=[...fried.items,...raw.items,...wood.items,...filet.items,...ribeye.items,...ceviche.items,...cevicheGin.items,...cevicheFinal.items,...cevicheGinWine.items,...cevicheCocktail.items,...roastWine.items,...roastDrinks.items,...roastWhiskey.items,...gatorDrinks.items,...gatorRum.items,...gatorTequila1.items,...gatorTequila2.items,...gatorNA.items,...peach.items,...peachFinal.items,...burgerWine.items,...burgerWineFinal.items,...burgerFinal.items,...redfishGin.items,...redfishFinal.items,...pearBourbon.items,...pearWhiskey.items,...pearFinal.items,...chickenBiscuit.items,...snapper.items,...salmonFinal.items,...crabVodka.items,...crabFinal.items,...wingsFinal.items,...eggsVodka.items,...eggsFinal.items,...mushroomFinal.items,...tomatoFinal.items,...beignetsFinal.items,...brunchFinal.items,...smallFinal.items,...smallRemaining.items,...filetFinal.items,...ribeyeWine.items,...ribeyeFinal.items,...dateFinal.items,...elvisFinal.items,...midnightWhiskey.items,...midnightFinal.items,...wafflesBourbon.items,...wafflesWorld.items,...wafflesWhiskeyFinal.items,...wafflesFinal.items,...cornTequila.items,...cornDrinks.items,...cornWhiskey.items,...cornWorldRye.items,...cornRye.items,...cornFinal.items,...roastTequila.items,...roastRumGin.items,...roastWhiskey2.items,...roastWhiskey3.items,...roastWorld.items,...roastRye.items,...roastRyeNext.items,...roastBourbon.items,...roastFinal.items],refined=new Map(refinements.map(row=>[row.drinkId+'|'+row.after.dishId,row]));
  assert.equal(refined.size,698);
  for(const row of refinements){
    const entry=get(row.drinkId),current=entry.pairings.restaurant.find(pair=>pair.dishId===row.after.dishId);
    assert.equal(row.before.dishId,row.after.dishId);assert.ok(!row.before.editorialReview);
    assert.deepEqual(baseline.get(row.drinkId).find(pair=>pair.dishId===row.before.dishId),row.before);
    assert.deepEqual(current,row.after);assert.ok(current.conditional);
    assert.ok(entry.research.flavorCheck.evidenceUrls.includes(current.editorialReview.drinkSourceUrl));
    assert.match(current.editorialReview.scope,/not a tested pairing/i);
  }
  for(const entry of entries){
    const original=entry.pairings.restaurant.flatMap(pair=>{const row=refined.get(entry.id+'|'+pair.dishId);return row?[row.before]:pair.editorialReview?[]:[pair];});
    assert.deepEqual(original,baseline.get(entry.id),entry.id);
  }
  const addedKeys=[...expansion.additions,...wave2.additions,...wave3.additions,...wave4.additions,...wave5.additions,...wave6.additions,...wave7.additions,...wave8.additions,...wave9.additions,...wave10.additions,...wave11.additions,...wave12.additions,...wave13.additions,...wave14.additions,...wave15.additions,...read('../audits/filet-wine-pairings-1781.json').additions,...read('../audits/chicken-biscuit-wine-pairings-1782.json').additions].map(row=>row.drinkId+'|'+row.pair.dishId);
  assert.equal(addedKeys.length,152);assert.equal(new Set(addedKeys).size,152);assert.ok(addedKeys.every(key=>!refined.has(key)));
  assert.deepEqual(new Set([...addedKeys,...refined.keys()]),new Set(newPairs.map(row=>row.drinkId+'|'+row.pair.dishId)));
  for(const row of wave7.additions){
    const entry=get(row.drinkId),pair=entry.pairings.restaurant.find(p=>p.dishId===row.pair.dishId);
    assert.deepEqual(pair,row.pair);assert.equal(row.before,null);assert.equal(pair.conditional,true);
    assert.ok(entry.research.flavorCheck.evidenceUrls.includes(pair.editorialReview.drinkSourceUrl));
    assert.match(pair.editorialReview.scope,/not a tested pairing/i);
  }
  for(const row of wave6.additions){
    const entry=get(row.drinkId);const pair=entry.pairings.restaurant.find(p=>p.dishId===row.pair.dishId);
    assert.deepEqual(pair,row.pair);assert.equal(row.before,null);assert.equal(entry.menu.seasonal,true);
    assert.equal(pair.conditional,true);assert.match(pair.editorialReview.scope,/not a tested pairing/i);
  }
  for(const row of expansion.additions){
    const entry=get(row.drinkId);
    const pair=entry.pairings.restaurant.find(p=>p.dishId===row.pair.dishId);
    assert.deepEqual(pair,row.pair);
    assert.equal(row.before,null);
    assert.equal(pair.conditional,true);
    assert.equal(pair.editorialReview.checkedAt,'2026-12-23');
    assert.match(pair.editorialReview.scope,/not.*tested/i);
    assert.ok(entry.research.flavorCheck.evidenceUrls.includes(pair.editorialReview.drinkSourceUrl));
    assert.equal(pair.editorialReview.foodSourceUrl,'https://voodoobayou.com/menu/');
    assert.ok(pair.editorialReview.drinkFacts && pair.editorialReview.dishFacts);
    assert.equal(entry.menu.status,'listed');
    assert.ok(['High','Medium'].includes(entry.research.confidence));
    assert.doesNotMatch(entry.research.flavorCheck.status,/unresolved|partial/i);
  }
  for(const row of wave2.additions){
    const entry=get(row.drinkId);
    const pair=entry.pairings.restaurant.find(p=>p.dishId===row.pair.dishId);
    assert.deepEqual(pair,row.pair);
    assert.equal(row.before,null);
    assert.equal(pair.conditional,true);
    assert.equal(pair.editorialReview.checkedAt,'2026-12-23');
    assert.match(pair.editorialReview.scope,/not.*tested/i);
    assert.ok(entry.research.flavorCheck.evidenceUrls.includes(pair.editorialReview.drinkSourceUrl));
    assert.equal(pair.editorialReview.foodSourceUrl,'https://voodoobayou.com/menu/');
    assert.ok(pair.editorialReview.drinkFacts && pair.editorialReview.dishFacts);
    assert.equal(entry.menu.status,'listed');
    if(entry.id==='aqua-panna'){assert.match(entry.research.flavorCheck.status,/partial/);assert.match(pair.editorialReview.drinkFacts,/still spring water/i);assert.match(pair.editorialReview.scope,/no new sensory/i);}
    else assert.doesNotMatch(entry.research.flavorCheck.status,/unresolved|partial/i);
  }
  for(const dish of ['bbq-shrimp','caesar','cajun-crab-hushpuppies','salmon-tartare','carbonara','biscuits','gumbo','etouffee','jambalaya','holy-sunday']){
    assert.equal(entries.filter(e=>!e.duplicateOf&&e.pairings.restaurant.some(p=>p.dishId===dish)).length,['cajun-crab-hushpuppies','carbonara'].includes(dish)?4:3,dish);
  }
});

test('all formerly singleton dishes have a menu non-alcoholic alternative, with new spicy-dish cautions',()=>{
  for(const id of ['biscuits','gumbo','etouffee','jambalaya','holy-sunday']){
    const options=entries.filter(e=>!e.duplicateOf&&e.pairings.restaurant.some(p=>p.dishId===id));
    assert.equal(options.length,3);
    assert.ok(options.some(e=>['Mocktail','Soft Drink','Water'].includes(e.family)));
  }
  const amber=entries.find(e=>e.name==='Spearfish Amber');
  assert.match(pairingGuidance(amber,amber.pairings.restaurant.find(p=>p.dishId==='jambalaya')).join(' '),/may intensify.*chile heat/i);
  const biscuit=get('taittinger');
  assert.match(pairingGuidance(biscuit,biscuit.pairings.restaurant.find(p=>p.dishId==='biscuits')).join(' '),/may intensify.*chile heat/i);
});

test('Rockefeller suggestions are separately source-qualified, not inherited chili-butter matches',()=>{
  const matches=entries.filter(entry=>!entry.duplicateOf&&entry.pairings.restaurant.some(pair=>pair.dishId==='oysters-rockefeller'));
  assert.deepEqual(matches.map(entry=>entry.id).sort(),['laurent-perrier-brut-champagne','santa-margherita']);
  const ledger=read('../audits/pairing-expansion-2026-12-24-rockefeller.json');
  assert.equal(ledger.baselinePairings,716);assert.equal(ledger.activePairings,718);
  for(const entry of matches){
    const pair=entry.pairings.restaurant.find(p=>p.dishId==='oysters-rockefeller');
    assert.equal(pair.conditional,true);
    assert.equal(pair.editorialReview.checkedAt,'2026-12-24');
    assert.match(pair.editorialReview.dishFacts,/garlic bread.*topping not specified/i);
    assert.match(pair.reason,/topping/i);
    assert.doesNotMatch(pair.reason,/chili butter|spinach|bacon|lemon juice|vinegar/i);
    assert.match(pair.editorialReview.scope,/not a tested pairing/i);
    assert.ok(entry.research.flavorCheck.evidenceUrls.includes(pair.editorialReview.drinkSourceUrl));
    assert.deepEqual(pair,ledger.additions.find(row=>row.drinkId===entry.id).pair);
  }
});

test('compact pairing guidance excludes only the generic reference sentence, retaining every specific caution',()=>{
  const generic='Confirm the bottle or recipe first; this match uses the reference profile.';
  let count=0,only=0;
  for(const entry of entries.filter(e=>!e.duplicateOf))for(const pair of entry.pairings.restaurant){
    const full=pairingGuidance(entry,pair);
    const compact=pairingGuidance(entry,pair,{includeReferenceNote:false});
    assert.deepEqual(compact,full.filter(note=>note!==generic),entry.id+' / '+pair.dishId);
    if(full.includes(generic)){count++;if(full.length===1)only++;}
  }
  assert.equal(count,EXPECTED_PAIRING_COUNT);
  assert.equal(only,EXPECTED_GENERIC_ONLY_COUNT);
});
