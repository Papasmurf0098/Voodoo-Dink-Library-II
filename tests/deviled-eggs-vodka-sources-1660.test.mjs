import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const {entries}=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url)));
const ids=['belvedere-organic-vodka','chopin-potato-vodka','grey-goose-vodka','svedka-vodka','ketel-one-vodka','skyy-vodka','elit-vodka-by-stoli','titos-handmade-vodka','wheatley-vodka'];
test('nine deviled egg vodka pairings preserve exact reference evidence but independently explain the dish',()=>{
 for(const id of ids){const e=entries.find(e=>e.id===id),p=e.pairings.restaurant.find(p=>p.dishId==='eggs'),other=e.pairings.restaurant.find(p=>p.dishId==='crab'),r=p.editorialReview;assert.ok(r,id);assert.equal(p.conditional,true);assert.equal(r.drinkSourceUrl,other.editorialReview.drinkSourceUrl);assert.equal(r.drinkFacts,other.editorialReview.drinkFacts);assert.equal(r.scope,other.editorialReview.scope);assert.match(r.dishFacts,/Deviled Eggs.*caviar.*black truffle.*Dijon.*lemon EVOO.*chive/i);assert.match(p.reason,/egg|caviar/i);assert.doesNotMatch(p.reason,/crab|succotash|frisée/i);assert.match(p.reason,/small sip/i);}
 assert.doesNotMatch(entries.find(e=>e.id==='svedka-vodka').pairings.restaurant.find(p=>p.dishId==='eggs').reason,/corn|wheat|citrus/i);
});
