import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,root} from './app-fixture.mjs';
import {normalizeCatalog,filterCatalog} from '../js/catalog.js';
import {pairingExamples} from '../js/pairing-guidance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));const grinch=entries.find(e=>e.id==='the-grinch');
test('seasonal Grinch has two source-qualified editorial dessert suggestions but retains seasonal and recipe uncertainty',()=>{
 assert.deepEqual(grinch.pairings.restaurant.map(p=>p.dishId),['chocolate','beignets']);
 assert.equal(grinch.menu.seasonal,true);assert.equal(grinch.strength.confirmation,'recipe-dependent');assert.equal(grinch.strength.abv,undefined);
 for(const p of grinch.pairings.restaurant){
  assert.equal(p.conditional,true);assert.match(p.editorialReview.scope,/not a tested pairing.*seasonal stock/i);
  assert.match(p.editorialReview.drinkFacts,/recipe.*unverified/i);
  assert.ok(grinch.research.flavorCheck.evidenceUrls.includes(p.editorialReview.drinkSourceUrl));
 }
 const base={family:'Cocktail',category:'All',scope:'all',query:'grinch',confidence:'All',favorites:new Set(),recent:[],flavor:'',menu:'listed'};
 for(const dish of ['chocolate','beignets'])assert.deepEqual(filterCatalog(entries,{...base,dish}).map(e=>e.id),['the-grinch']);
});
test('seasonal candidates remain searchable but not automatic example suggestions',()=>{
 const a={...grinch,pairings:{restaurant:[{dishId:'chocolate',reason:'Editorial example'}]}};
 assert.equal(pairingExamples([a],'chocolate').length,0);
 assert.ok(filterCatalog(entries,{family:'Cocktail',category:'All',scope:'all',query:'grinch',confidence:'All',favorites:new Set(),recent:[],flavor:'',dish:'chocolate',menu:'listed'}).length);
});
test('actual profile and dish-filtered return retain seasonal listing, no exact recipe or numeric ABV',async()=>{
 const ui=await mount('?q=grinch&dish=chocolate');
 try{
  const card=ui.$('[data-card-id="the-grinch"]');assert.ok(card);assert.match(card.textContent,/Seasonal listing/);
  ui.click('[data-drink-id="the-grinch"]');
  assert.match(ui.$('#profilePairings').textContent,/Midnight Fortune.*Beignets/is);
  assert.match(ui.$('#profileService').textContent,/Seasonal menu listing/);
  assert.match(ui.$('.profile-hero__strength').textContent,/ABV not published/);
  assert.ok(ui.$('.build-sheet-missing'));
  ui.click('[data-action="close-profile"]');assert.equal(ui.$('#dishSelect').value,'chocolate');assert.equal(ui.$('#resultCount').textContent,'1 profile');
 }finally{ui.close();}
});
