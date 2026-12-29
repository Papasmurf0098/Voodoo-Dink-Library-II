import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const a=readFileSync(new URL('../data/drinks.json',import.meta.url)),b=readFileSync(new URL('../drinks.json',import.meta.url)),{entries}=JSON.parse(a);
const ids=['cave-de-lugny-les-charmes','barone-fini','santa-margherita','aqua-panna','san-pellegrino'],pair=id=>entries.find(e=>e.id===id).pairings.restaurant.find(p=>p.dishId==='raw-oysters');
test('five existing Raw Oysters relationships distinguish source-backed reference facts from unspecified accompaniments and actual venue service',()=>{
 assert.deepEqual(a,b);for(const id of ids){const e=entries.find(e=>e.id===id),p=pair(id),r=p.editorialReview;assert.ok(r,id);assert.ok(p.conditional);assert.equal(r.checkedAt,'2026-12-29');assert.ok(e.research.flavorCheck.evidenceUrls.includes(r.drinkSourceUrl),id);assert.equal(r.foodSourceUrl,'https://voodoobayou.com/menu/');assert.match(r.dishFacts,/daily.*accompaniments.*not specified/i);assert.match(r.scope,/not a tested pairing.*venue endorsement.*dietary guarantee/i);assert.doesNotMatch(r.dishFacts,/lemon|mignonette|horseradish/i);}
 assert.match(pair('barone-fini').editorialReview.scope,/Valdadige.*Alto Adige.*confirm/i);assert.match(pair('cave-de-lugny-les-charmes').reason,/rich.*broad.*fuller/i);
 assert.match(pair('aqua-panna').reason,/still water/i);assert.match(pair('san-pellegrino').reason,/gentle bubbles.*mineral/i);assert.notEqual(pair('aqua-panna').reason,pair('san-pellegrino').reason);
 for(const id of ['aqua-panna','san-pellegrino'])assert.match(pair(id).editorialReview.scope,/propos(?:ed|es).*not.*tested/i);
});
