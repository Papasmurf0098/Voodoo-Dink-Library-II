import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const {entries}=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url)));
const ids=['high-west-campfire','iron-smoke-straight-bourbon-whiskey','compass-box-peat-monster','lagavulin-16-year','laphroaig-10-year','oban-14-year','nikka-taketsuru-pure-malt'];
const pair=id=>entries.find(e=>e.id===id).pairings.restaurant.find(p=>p.dishId==='wings');
test('all twelve wings suggestions have precise source notes and whiskey heat cautions',()=>{
 const ps=entries.flatMap(e=>e.pairings.restaurant.filter(p=>p.dishId==='wings'));assert.equal(ps.length,12);assert.ok(ps.every(p=>p.editorialReview));
 for(const id of ids){const p=pair(id),r=p.editorialReview;assert.equal(p.conditional,true);assert.ok(entries.find(e=>e.id===id).research.flavorCheck.evidenceUrls.includes(r.drinkSourceUrl));assert.match(r.dishFacts,/Hickory Smoked Chicken Wings.*Blue Cheese.*Buffalo Sauce.*Celery/i);assert.match(r.scope,/2026-12-23.*without new retrieval/i);assert.match(r.scope,/not a tested pairing.*dietary guarantee/i);assert.match(r.scope,/not.*heat|heat.*vary/i);assert.match(p.reason,/heat|spicy/i);}
 assert.match(pair(ids[0]).editorialReview.drinkFacts,/gentle smoke.*nose.*sweet smoke.*finish/i);
 assert.match(pair(ids[1]).editorialReview.scope,/complimentary.*not.*Casket Strength/i);
 assert.match(pair(ids[2]).editorialReview.scope,/apple.*vanilla.*not.*palate/i);
 assert.match(pair(ids[3]).editorialReview.scope,/2023.*not.*venue/i);
 assert.match(pair(ids[4]).editorialReview.scope,/not.*cask-strength.*sherry/i);
 assert.match(pair(ids[5]).editorialReview.drinkFacts,/light smoke.*aroma.*smoke.*finish/i);
 assert.match(pair(ids[6]).editorialReview.scope,/not.*older/i);
});
