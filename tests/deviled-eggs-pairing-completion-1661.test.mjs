import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const {entries}=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url)));
const ids=['laurent-perrier-brut-champagne','opera-prima','perrier-jouet','taittinger','veuve-clicquot-yellow-label','veuve-clicquot-rose','laurent-perrier-rose-brut','moet-chandon','pimp-chalice','boujie-mimosa'];
const pair=id=>entries.find(e=>e.id===id).pairings.restaurant.find(p=>p.dishId==='eggs');
test('all twenty Deviled Eggs pairings have individual source notes and cuvée/recipe scope',()=>{
 const ps=entries.flatMap(e=>e.pairings.restaurant.filter(p=>p.dishId==='eggs'));assert.equal(ps.length,20);assert.ok(ps.every(p=>p.editorialReview));
 for(const id of ids){const p=pair(id),r=p.editorialReview;assert.equal(p.conditional,true);assert.ok(entries.find(e=>e.id===id).research.flavorCheck.evidenceUrls.includes(r.drinkSourceUrl));assert.match(r.dishFacts,/Deviled Eggs.*caviar.*black truffle.*Dijon.*lemon EVOO.*chive/i);assert.match(r.scope,/not a tested pairing.*dietary guarantee/i);}
 assert.match(pair(ids[0]).editorialReview.scope,/La Cuvée.*not.*rosé/i);
 assert.match(pair(ids[1]).editorialReview.scope,/2026-12-29.*Brut.*not.*other/i);
 assert.match(pair(ids[3]).editorialReview.scope,/2026-12-29.*generally.*not.*venue/i);
 assert.match(pair(ids[4]).editorialReview.drinkFacts,/aroma.*palate.*no.*finish/i);
 assert.match(pair(ids[5]).editorialReview.scope,/not.*Yellow Label/i);
 assert.match(pair(ids[8]).editorialReview.scope,/historical.*not.*current/i);assert.doesNotMatch(pair(ids[8]).reason,/bergamot/i);
 assert.match(pair(ids[9]).editorialReview.scope,/Moët.*not.*cuvée/i);
});
