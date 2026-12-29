import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const a=readFileSync(new URL('../data/drinks.json',import.meta.url)),b=readFileSync(new URL('../drinks.json',import.meta.url)),{entries}=JSON.parse(a);
const ids=['casamigos-mezcal-joven','del-maguey-chichicapa','del-maguey-tobala','del-maguey-vida','los-vecinos-del-campo-espadin'],pair=id=>entries.find(e=>e.id===id).pairings.restaurant.find(p=>p.dishId==='wood-oysters');
test('five mezcal references explicitly qualify the regular chili-butter oysters rather than the Rockefeller special',()=>{
 assert.deepEqual(a,b);for(const id of ids){const e=entries.find(e=>e.id===id),p=pair(id),r=p.editorialReview;assert.ok(r,id);assert.equal(p.conditional,true);assert.ok(e.research.flavorCheck.evidenceUrls.includes(r.drinkSourceUrl));assert.equal(r.foodSourceUrl,'https://voodoobayou.com/menu/');assert.match(r.dishFacts,/regular.*chili butter.*garlic bread/i);assert.match(r.scope,/Rockefeller.*not a tested pairing/i);assert.match(r.scope,/mechanistic.*not.*these drinks/i);assert.match(p.reason,/heat|warmth/i);}
 assert.match(pair(ids[0]).reason,/delicate smoke.*black pepper/i);assert.match(pair(ids[1]).reason,/chipotle.*mint/i);assert.match(pair(ids[2]).reason,/creamy.*earth.*cinnamon/i);assert.match(pair(ids[3]).editorialReview.scope,/Clásico.*not Vida Puebla/i);assert.match(pair(ids[4]).editorialReview.drinkFacts,/2018.*release.*not.*aroma/i);
 assert.equal(new Set(ids.map(id=>pair(id).reason)).size,5);
});
