import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';import * as cat from '../js/catalog.js';
const entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),base={family:'All',category:'All',scope:'all',confidence:'All',query:'',favorites:new Set(),recent:[],dish:'',flavor:'',menu:''};
const original='Which beers under $8 taste like honey?',reverse='Show me beers that taste of honey under $8?',target='Which beers under $8 have honey in the aroma?';
test('plain taste-like requests mean exact primary palate words, never an ingredient or venue tasting claim',()=>{
 const canonical='Which beers under $8 have citrus on the palate?',expected=cat.parseRegularDrinkPriceQuery(canonical);
 for(const q of ['Which beers under $8 taste like citrus?','What beers taste of citrus under $8?','Show me beers that taste like citrus under $8?','Show beers under $8 that taste of citrus?']){
  assert.deepEqual(cat.parseRegularDrinkPriceQuery(q),expected,q);assert.deepEqual(cat.filterCatalog(entries,{...base,query:q}).map(e=>e.id),cat.filterCatalog(entries,{...base,query:canonical}).map(e=>e.id));
 }
 for(const q of ['Which beers under $8 taste like no honey?','Which beers taste like honey or malt under $8?','Which beers taste like honey and malt under $8?','Which beers taste like honey in the aroma under $8?','Which beers taste like honey without sulfites under $8?','Which beers taste like honey under 8?','Which cheap beers taste like honey under $8?','Which beers taste like honey under $8 and $9?'])assert.equal(cat.parseRegularDrinkPriceQuery(q),null,q);
});
test('alternate-stage recovery makes the replacement stage explicit, preserving exactly the same subject, phrase and amount',()=>{
 assert.equal(cat.changePriceTastingStageQuery(original,'Aroma'),target);
 assert.equal(cat.changePriceTastingStageQuery(reverse,'Aroma'),'Show me beers with honey in the aroma under $8?');
 assert.equal(cat.changePriceTastingStageQuery(original,'Palate'),'');
 assert.equal(cat.changePriceTastingStageQuery('Which beers taste like honey between $9 and $4?','Aroma'),'');
});
test('zero palate matches offer only counted same-budget true aroma references and restore original natural wording',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent(original));try{
  const origin=u.win.location.href,btn=u.$('[data-action="change-price-tasting-stage"][data-stage="Aroma"]');assert.ok(btn);assert.equal(btn.dataset.count,'2');u.click('[data-action="change-price-tasting-stage"][data-stage="Aroma"]');
  assert.equal(u.$('#searchInput').value,target);assert.equal(u.$('#resultCount').textContent,'2 profiles');for(const c of u.win.document.querySelectorAll('.catalog-card'))assert.match(c.querySelector('[data-price-tasting]').textContent,/Aroma: honey/i);
  u.click('#strengthTastingRecoveryReturn');await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,original);
 }finally{u.close()}
});
test('one exact dish keeps the implicit palate price and reference scope separate',async()=>{
 const q='Which beers under $8 taste like citrus and pair with Chicken and Biscuit?',u=await mount('?q='+encodeURIComponent(q));try{
  const b=u.$('#pairingQuestionJump');assert.equal(b.hidden,false);assert.equal(b.dataset.count,'1');assert.equal(b.dataset.budget,'Which beers under $8 taste like citrus?');u.click('#pairingQuestionJump');assert.equal(u.$('#dishSelect').value,'fried-chicken');assert.match(u.$('.catalog-card').textContent,/Funky Buddha Floridian/);assert.match(u.$('[data-price-tasting]').textContent,/Palate.*citrus.*not verified venue taste/is);
 }finally{u.close()}
});
