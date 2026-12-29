import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const {entries}=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url)));
const ids=['belvedere-organic-vodka','chopin-potato-vodka','grey-goose-vodka','svedka-vodka','ketel-one-vodka','skyy-vodka','elit-vodka-by-stoli','titos-handmade-vodka','wheatley-vodka'];
const pair=id=>entries.find(e=>e.id===id).pairings.restaurant.find(p=>p.dishId==='crab');
test('nine existing crab cake vodka suggestions preserve exact evidence dates and individual conditional notes',()=>{
 for(const id of ids){const e=entries.find(e=>e.id===id),p=pair(id),r=p.editorialReview;assert.ok(r,id);assert.equal(p.conditional,true);assert.ok(e.research.flavorCheck.evidenceUrls.includes(r.drinkSourceUrl));assert.match(r.dishFacts,/Jumbo Lump Crab Cake.*Creole Mustard Sauce.*Succotash.*Frisée/i);assert.match(r.scope,/2026-12-23.*without new retrieval/i);assert.match(r.scope,/not a tested pairing.*dietary guarantee/i);assert.match(p.reason,/small sip|small pour/i);}
 assert.match(pair(ids[0]).editorialReview.drinkFacts,/nose.*palate.*finish/i);
 assert.match(pair(ids[1]).editorialReview.scope,/not.*rye or wheat/i);
 assert.match(pair(ids[2]).editorialReview.drinkFacts,/lemon zest.*nose.*citrus.*palate/i);
 assert.match(pair(ids[3]).editorialReview.scope,/corn.*wheat|wheat.*corn/i);assert.doesNotMatch(pair(ids[3]).reason,/corn|wheat|pepper|citrus/i);
 assert.match(pair(ids[5]).editorialReview.scope,/not measured salt/i);
 assert.match(pair(ids[6]).editorialReview.scope,/2026.*not.*2025/i);
 assert.match(pair(ids[7]).editorialReview.drinkFacts,/white pepper.*nose.*black pepper.*palate/i);
 assert.match(pair(ids[8]).editorialReview.drinkFacts,/grain aroma.*vanilla.*palate/i);
});
