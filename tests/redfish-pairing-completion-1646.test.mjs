import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const {entries}=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url)));
const pair=id=>entries.find(e=>e.id===id).pairings.restaurant.find(p=>p.dishId==='redfish');
test('all fourteen regular Redfish suggestions are individually sourced, including exact Sauvignon Blanc and light lager references',()=>{
 const pairs=entries.flatMap(e=>e.pairings.restaurant.filter(p=>p.dishId==='redfish'));assert.equal(pairs.length,14);assert.ok(pairs.every(p=>p.editorialReview));
 for(const id of ['kim-crawford','wither-hills','corona-light']){const p=pair(id),r=p.editorialReview;assert.ok(p.conditional);assert.ok(entries.find(e=>e.id===id).research.flavorCheck.evidenceUrls.includes(r.drinkSourceUrl));assert.match(r.dishFacts,/Half Shell.*Chili Butter.*White Rice.*Braised Green Beans.*contains pork.*Charred Lemon/i);assert.match(r.scope,/not a tested pairing.*dietary guarantee/i);}
 assert.match(pair('kim-crawford').editorialReview.scope,/vintage.*not confirmed/i);assert.match(pair('wither-hills').editorialReview.drinkFacts,/guava.*nose.*juicy citrus.*acidity/i);assert.match(pair('corona-light').editorialReview.scope,/strengths differ.*not.*venue ABV/i);assert.doesNotMatch(pair('corona-light').reason,/cools|neutralizes|cleanses/i);
});
