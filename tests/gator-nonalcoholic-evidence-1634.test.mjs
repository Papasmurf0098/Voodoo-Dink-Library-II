import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const a=readFileSync(new URL('../data/drinks.json',import.meta.url)),b=readFileSync(new URL('../drinks.json',import.meta.url)),{entries}=JSON.parse(a),ids=['red-bull','sugar-free-red-bull','red-bull-watermelon'];
const pair=id=>entries.find(e=>e.id===id).pairings.restaurant.find(p=>p.dishId==='gator');
test('all 27 existing Gator options now have individually scoped evidence, including three distinct menu-listed soft drinks',()=>{
 assert.deepEqual(a,b);const pairs=entries.flatMap(e=>e.pairings.restaurant.filter(p=>p.dishId==='gator'));assert.equal(pairs.length,27);assert.ok(pairs.every(p=>p.editorialReview));
 for(const id of ids){const p=pair(id),r=p.editorialReview;assert.equal(p.conditional,true);assert.ok(entries.find(e=>e.id===id).research.flavorCheck.evidenceUrls.includes(r.drinkSourceUrl));assert.match(r.dishFacts,/Chicken-Fried.*Onions.*Charred Lemon.*Chipotle Aioli/i);assert.match(r.scope,/not a tested pairing.*dietary guarantee/i);assert.match(r.scope,/not.*heat relief/i);assert.doesNotMatch(p.reason,/cools|neutralizes|acidic flavors/i);}
 assert.match(pair(ids[0]).editorialReview.scope,/sweet-tart.*expectation.*not.*manufacturer/i);assert.match(pair(ids[1]).editorialReview.scope,/not.*Red Bull Zero/i);assert.match(pair(ids[2]).editorialReview.drinkFacts,/Red Edition.*watermelon/i);assert.match(pair(ids[2]).editorialReview.scope,/regular or sugarfree.*not.*confirmed/i);
});
