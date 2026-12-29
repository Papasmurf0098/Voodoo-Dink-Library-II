import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const {entries}=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url)));
const ids=['cave-de-lugny-les-charmes','barone-fini','santa-margherita','saint-vallencourt','lavender-love','la-fin-du-monde','michelob-ultra','vicki-vallencourt'];
const pair=id=>entries.find(e=>e.id===id).pairings.restaurant.find(p=>p.dishId==='crab');
test('all seventeen regular crab cake suggestions have sources and accurate stage and recipe boundaries',()=>{
 const ps=entries.flatMap(e=>e.pairings.restaurant.filter(p=>p.dishId==='crab'));assert.equal(ps.length,17);assert.ok(ps.every(p=>p.editorialReview));
 for(const id of ids){const p=pair(id),r=p.editorialReview;assert.equal(p.conditional,true);assert.ok(entries.find(e=>e.id===id).research.flavorCheck.evidenceUrls.includes(r.drinkSourceUrl));assert.match(r.scope,/2026-12-23.*without new retrieval/i);assert.match(r.scope,/not a tested pairing.*dietary guarantee/i);assert.match(r.dishFacts,/Jumbo Lump Crab Cake.*Creole Mustard Sauce.*Succotash.*Frisée/i);}
 assert.match(pair(ids[0]).editorialReview.drinkFacts,/citrus.*nose.*velvety.*palate/i);
 assert.match(pair(ids[1]).editorialReview.scope,/Valdadige.*not.*Alto Adige/i);
 assert.match(pair(ids[2]).editorialReview.drinkFacts,/Golden Delicious apple.*aroma.*not.*palate/i);
 assert.match(pair(ids[3]).editorialReview.scope,/4\.25.*not.*finished/i);
 assert.match(pair(ids[4]).editorialReview.scope,/not.*Champagne brand|no.*Champagne brand/i);
 assert.match(pair(ids[5]).editorialReview.drinkFacts,/mild hop bitterness.*palate.*dry finish/i);
 assert.match(pair(ids[6]).editorialReview.scope,/2024.*trade/i);
 assert.match(pair(ids[7]).editorialReview.scope,/basil.*prior.*not.*current/i);assert.doesNotMatch(pair(ids[7]).reason,/basil/i);
});
