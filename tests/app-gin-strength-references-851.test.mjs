import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{getProductStrengthReference}from'../js/provenance.js';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root))).entries;
test('seven exact gin strengths preserve separately documented ABV/proof and named expression boundaries',()=>{
 for(const [id,abv,proof,scope,source] of [['st-george-terroir-gin',45,90,'abv-only','stgeorgespirits.com/'],['st-george-botanivore',45,90,'abv-only','stgeorgespirits.com/'],['the-botanist-islay-dry-gin',46,92,'abv-and-proof','thebotanist.com/en-us/'],['aviation-american-gin',42,84,'abv-and-proof','aviationgin.com/'],['sipsmith-london-dry-gin',41.6,83.2,'abv-only','sipsmith.com/us/'],['monkey-47-schwarzwald-dry-gin',47,94,'abv-only','monkey47.com/nutritional-information'],['gray-whale-gin',43,86,'abv-and-proof','graywhalespirits.com/pages/gin']]){
  const e=entries.find(x=>x.id===id),r=getProductStrengthReference(e);assert.ok(r,id);assert.equal(r.abv,abv);assert.equal(r.proof,proof);assert.equal(r.numericScope,scope);assert.ok(r.url.includes(source));assert.equal(r.accessed,'2026-12-27');assert.equal(getProductStrengthReference({...e,name:e.name+' other release'}),null);
 }
 assert.match(getProductStrengthReference(entries.find(x=>x.id==='aviation-american-gin')).supports,/final bottling.*84 proof.*142-proof heart cut/i);
 assert.match(getProductStrengthReference(entries.find(x=>x.id==='st-george-botanivore')).supports,/2026.*Botanivore.*45% ABV.*proof.*recorded/i);
});
test('gin side-by-side numeric evidence distinguishes ABV-only from both fields and preserves recorded numbers',async()=>{
 const ui=await mount('?drink=sipsmith-london-dry-gin&compare=the-botanist-islay-dry-gin');
 try{await until(()=>ui.$('#compareOutput:not([hidden])'));const cells=[...ui.$('#compareStrengthReference').querySelectorAll('[data-strength-evidence]')];assert.deepEqual(cells.map(x=>x.dataset.strengthEvidence),['matched','matched']);assert.match(cells[0].textContent,/41.6% ABV.*83.2 proof.*ABV explicitly sourced · proof recorded/s);assert.match(cells[1].textContent,/46.0% ABV.*92.0 proof.*Matching numeric source/s);assert.match(ui.$('#compareStrengthReference').textContent,/not verified venue strength or serving size/);}
 finally{ui.close();}
});
