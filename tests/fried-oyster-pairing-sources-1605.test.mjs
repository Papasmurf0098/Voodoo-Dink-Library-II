import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const a=readFileSync(new URL('../data/drinks.json',import.meta.url)),b=readFileSync(new URL('../drinks.json',import.meta.url)),{entries}=JSON.parse(a);
const id='frenchmen-fried-oysters';
const updated=['laurent-perrier-brut-champagne','opera-prima','perrier-jouet','taittinger','veuve-clicquot-yellow-label','veuve-clicquot-rose','laurent-perrier-rose-brut','moet-chandon','stella','michelob-ultra','aperol-spritz'];
test('the eleven existing fried-oyster drink relationships have distinct exact-source editorial evidence, not venue or dietary claims',()=>{
 assert.deepEqual(a,b);const reasons=new Set();
 for(const key of updated){const e=entries.find(e=>e.id===key),pair=e.pairings.restaurant.find(p=>p.dishId===id),r=pair.editorialReview;assert.ok(r,key);assert.equal(r.kind,'editorial-source-application');assert.equal(r.checkedAt,'2026-12-29');assert.equal(r.foodSourceUrl,'https://voodoobayou.com/menu/');assert.ok(e.research.flavorCheck.evidenceUrls.includes(r.drinkSourceUrl),key);assert.match(r.scope,/not a tested pairing.*venue endorsement.*dietary guarantee/i);assert.match(r.dishFacts,/honeydew.*white balsamic vinegar.*green goddess/i);assert.ok(pair.conditional);assert.ok(r.drinkFacts.length>20);assert.ok(r.principleSourceUrl.startsWith('https://'));reasons.add(pair.reason);}
 assert.equal(reasons.size,updated.length);assert.ok(entries.find(e=>e.id==='san-pellegrino').pairings.restaurant.some(p=>p.dishId===id&&p.editorialReview.checkedAt==='2026-12-26'));
});
test('two generic lagers now give distinguishable source-scoped palate cues; spritz and unresolved Brut are not tasted venue claims',()=>{
 const pair=key=>entries.find(e=>e.id===key).pairings.restaurant.find(p=>p.dishId===id);
 assert.match(pair('michelob-ultra').reason,/light body.*crisp bitterness/i);assert.match(pair('stella').reason,/malt.*hop bitterness.*dry finish/i);assert.notEqual(pair('michelob-ultra').reason,pair('stella').reason);
 assert.match(pair('aperol-spritz').editorialReview.drinkFacts,/Aperol.*Champagne Brut.*sparkling water/i);assert.match(pair('aperol-spritz').editorialReview.scope,/ingredient-based expectation/i);assert.match(pair('opera-prima').editorialReview.scope,/Brut.*exact.*bottle/i);
});
