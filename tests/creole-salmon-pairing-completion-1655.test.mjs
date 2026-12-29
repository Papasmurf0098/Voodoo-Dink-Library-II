import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const {entries}=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url)));
const ids=['thomas-schmitt','fleurs-de-prairie','whispering-angel','beeker','blanche-devereaux-vol-2','eric-louis-pinot-noir'];
const pair=id=>entries.find(e=>e.id===id).pairings.restaurant.find(p=>p.dishId==='salmon');
test('all seven regular Creole Mustard Salmon suggestions have individual source notes scoped to exact named reference and dish',()=>{
 const ps=entries.flatMap(e=>e.pairings.restaurant.filter(p=>p.dishId==='salmon'));assert.equal(ps.length,7);assert.ok(ps.every(p=>p.editorialReview));
 for(const id of ids){const p=pair(id),r=p.editorialReview;assert.equal(p.conditional,true);assert.ok(entries.find(e=>e.id===id).research.flavorCheck.evidenceUrls.includes(r.drinkSourceUrl));assert.match(r.dishFacts,/Creole Mustard Salmon.*Vegetable White Rice.*Creole Mustard Sauce/i);assert.match(r.scope,/not a tested pairing.*dietary guarantee/i);assert.doesNotMatch(p.reason,/chili butter|crawfish.cornbread|charred lemon/i);}
 assert.match(pair(ids[0]).editorialReview.scope,/QbA.*not.*Dry.*Kabinett/i);assert.match(pair(ids[1]).editorialReview.scope,/2024 Languedoc.*not.*venue/i);assert.match(pair(ids[2]).editorialReview.scope,/2024.*named.*not.*venue/i);assert.match(pair(ids[3]).editorialReview.scope,/not.*separate nose/i);assert.match(pair(ids[4]).editorialReview.scope,/Historical Vol. 2.*not.*Patrick.s Edition/i);assert.match(pair(ids[5]).editorialReview.scope,/2025.*not.*2026/i);
});
