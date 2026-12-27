import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{getProductStrengthReference}from'../js/provenance.js';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root))).entries;
test('seven named rum strengths distinguish direct numeric evidence from recorded equivalents',()=>{
 for(const [id,abv,proof,scope,source] of [['appleton-estate-12-year-old-rare-casks',43,86,'abv-only','appletonestate.com/en-us/'],['captain-morgan-original-spiced-rum',35,70,'abv-only','captainmorgan.com/en-us/'],['diplomatico-reserva-exclusiva',40,80,'abv-only','rondiplomatico.com/product/'],['goslings-black-seal-rum',40,80,'abv-and-proof','goslings.com/wp-content/'],['wray-nephew-white-overproof-rum',63,126,'abv-only','camparigroup.info/usa/'],['santa-teresa-1796',40,80,'abv-only','santateresarum.com/faq/'],['the-real-mccoy-5-year-aged-rum',40,80,'proof-only','therealmccoyrum.com/products/']]){
  const e=entries.find(x=>x.id===id),r=getProductStrengthReference(e);assert.ok(r,id);assert.equal(r.abv,abv);assert.equal(r.proof,proof);assert.equal(r.numericScope,scope);assert.ok(r.url.includes(source));assert.equal(r.accessed,'2026-12-27');assert.equal(getProductStrengthReference({...e,name:e.name+' other release'}),null);
 }
 assert.match(getProductStrengthReference(entries.find(x=>x.id==='goslings-black-seal-rum')).supports,/750 mL.*40%.*80 proof/i);
 assert.match(getProductStrengthReference(entries.find(x=>x.id==='the-real-mccoy-5-year-aged-rum')).supports,/80 proof.*ABV.*recorded/i);
 assert.match(getProductStrengthReference(entries.find(x=>x.id==='sailor-jerry-spiced-rum')).url,/abc\.virginia\.gov/);assert.equal(getProductStrengthReference(entries.find(x=>x.id==='herradura-blanco')),null);
});
test('comparison distinguishes proof-only 5-year rum from explicitly matching Black Seal bottle label',async()=>{
 const ui=await mount('?drink=the-real-mccoy-5-year-aged-rum&compare=goslings-black-seal-rum');
 try{await until(()=>ui.$('#compareOutput:not([hidden])'));const cells=[...ui.$('#compareStrengthReference').querySelectorAll('[data-strength-evidence]')];assert.deepEqual(cells.map(x=>x.dataset.strengthEvidence),['matched','matched']);assert.match(cells[0].textContent,/40.0% ABV.*80.0 proof.*Proof explicitly sourced · ABV recorded/s);assert.match(cells[1].textContent,/40.0% ABV.*80.0 proof.*Matching numeric source/s);assert.match(ui.$('#compareStrengthReference').textContent,/not verified venue strength or serving size/);}
 finally{ui.close();}
});
