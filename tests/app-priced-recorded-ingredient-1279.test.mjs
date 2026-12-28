import test from 'node:test';import assert from 'node:assert/strict';import{mount,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import * as cat from '../js/catalog.js';
const entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root))));
const q='Which cocktails under $15 list orgeat?',state={family:'All',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',menuSection:'',strengthScope:'',query:q};
test('explicit priced recorded-word question intersects exact cocktail ingredient wording with dated regular placements, not supported flavor expectations',()=>{
 const parsed=cat.parseRegularDrinkPriceQuery(q);assert.deepEqual(parsed,{kind:'under',cents:1500,family:'Cocktail',ingredientWords:'orgeat'});
 assert.deepEqual(cat.filterCatalog(entries,state).map(x=>x.id),['blanche-devereaux-vol-3']);assert.deepEqual(cat.matchingRegularDrinkPriceRates(entries.find(x=>x.id==='blanche-devereaux-vol-3'),parsed).map(x=>x.rate),['$12.99']);
 assert.deepEqual(cat.filterCatalog(entries,{...state,query:'Which cocktails under $12 list orgeat?'}),[]);
 assert.deepEqual(cat.filterCatalog(entries,{...state,family:'Wine'}),[]);
 assert.equal(cat.parseRegularDishPriceQuery(q),null);
 for(const text of ['Which cocktails under $15 list no orgeat?','Which cocktails under $15 list orgeat or almond?','Which cocktails under $15 list orgeat safe for allergy?','Which cocktails under $15 contain pineapple?','Which cocktails under $15 list pineapple without sugar?'])assert.equal(cat.parseRegularDrinkPriceQuery(text),null,text);
});
test('price and quoted recorded ingredient line coexist on a catalog card without implying current recipe or allergens',async()=>{const u=await mount('?q='+encodeURIComponent(q));try{
 assert.equal(u.$('#resultCount').textContent,'1 profile');const card=u.$('[data-card-id="blanche-devereaux-vol-3"]');assert.match(card.querySelector('.drink-price-match').textContent,/\$12\.99/);assert.match(card.querySelector('.card-ingredient-match').textContent,/orgeat/i);assert.match(u.$('#drinkPriceLookupScope').textContent,/recorded ingredient word.*orgeat.*not allergen verification/i);
 assert.equal(new URL(u.win.location.href).searchParams.get('family'),null);
}finally{u.close();}});
test('zero joint evidence never becomes an absence or allergen claim, or a misleading price-only scope clear',async()=>{const u=await mount('?q='+encodeURIComponent('Which cocktails under $1 list orgeat?'));try{assert.equal(u.$('#resultCount').textContent,'0 profiles');assert.match(u.$('.empty-state h2').textContent,/no joint recorded ingredient and price match/i);assert.match(u.$('.empty-state p').textContent,/missing wording is not evidence of absence.*not allergen verification/i);assert.match(u.$('[data-action="clear-price-query-only"]').textContent,/keep Cocktail recorded ingredient words/i);}finally{u.close();}});
