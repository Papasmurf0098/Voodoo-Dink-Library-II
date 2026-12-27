import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{getProductStrengthReference}from'../js/provenance.js';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root))).entries;
test('six named Irish product strength references keep regional and numeric source scopes distinct',()=>{
 for(const [id,abv,proof,scope,source] of [['jameson-black-barrel',40,80,'abv-only','jamesonwhiskey.com/uk-ua/'],['jameson-caskmates-ipa-edition',40,80,'abv-only','jamesonwhiskey.com/uk-ua/'],['jameson-caskmates-stout-edition',40,80,'abv-only','jamesonwhiskey.com/uk-ua/'],['redbreast-12-year',40,80,'abv-and-proof','redbreastwhiskey.com/en-us/'],['redbreast-15-year',46,92,'abv-and-proof','redbreastwhiskey.com/en-us/'],['green-spot',40,80,'abv-only','pernod-ricard.com/']]){
  const e=entries.find(x=>x.id===id),r=getProductStrengthReference(e);assert.ok(r,id);assert.equal(r.abv,abv);assert.equal(r.proof,proof);assert.equal(r.numericScope,scope);assert.ok(r.url.includes(source));assert.equal(r.accessed,'2026-12-27');assert.equal(getProductStrengthReference({...e,name:e.name+' other release'}),null);
 }
 assert.match(getProductStrengthReference(entries.find(x=>x.id==='green-spot')).supports,/2025.*Austria.*70 cL/);
 assert.match(getProductStrengthReference(entries.find(x=>x.id==='jameson-black-barrel')).supports,/regional.*40% ABV.*proof.*recorded/i);
 assert.equal(getProductStrengthReference(entries.find(x=>x.id==='yellow-spot-12-year')).numericScope,'abv-and-proof');assert.equal(getProductStrengthReference(entries.find(x=>x.id==='herradura-blanco')),null);
});
test('exact named Redbreast comparison uses both recorded proof numbers and matching source links without implying venue confirmation',async()=>{
 const ui=await mount('?drink=redbreast-12-year&compare=redbreast-15-year');
 try{await until(()=>ui.$('#compareOutput:not([hidden])'));const cells=[...ui.$('#compareStrengthReference').querySelectorAll('[data-strength-evidence]')];assert.deepEqual(cells.map(x=>x.dataset.strengthEvidence),['matched','matched']);assert.match(cells[0].textContent,/40.0% ABV.*80.0 proof/s);assert.match(cells[1].textContent,/46.0% ABV.*92.0 proof/s);assert.match(ui.$('#compareStrengthReference').textContent,/not verified venue strength or serving size/);assert.match(cells[0].querySelector('a').href,/12-year-old/);assert.match(cells[1].querySelector('a').href,/15-year-old/);}
 finally{ui.close();}
});
