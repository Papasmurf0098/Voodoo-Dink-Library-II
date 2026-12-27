import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{getProductStrengthReference}from'../js/provenance.js';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root))).entries;
test('five named Scotch references retain market and exact expression scope, ABV only',()=>{
 for(const [id,abv,proof,source] of [['the-glenlivet-12-year',40,80,'theglenlivet.com/en-us/whisky/12-year-old/'],['the-glenlivet-14-year-cognac-cask-selection',40,80,'theglenlivet.com/en-us/whisky/14-year-old-single-malt-scotch'],['the-glenlivet-18-year',40,80,'theglenlivet.com/en-us/whisky/18-year-old-single-malt-scotch'],['compass-box-peat-monster',46,92,'compassboxwhisky.com/en-us/products/the-peat-monster'],['lagavulin-16-year',43,86,'malts.com/en-us/products/lagavulin-16-year-old']]){
  const e=entries.find(x=>x.id===id),r=getProductStrengthReference(e);assert.ok(r,id);assert.equal(r.abv,abv);assert.equal(r.proof,proof);assert.equal(r.numericScope,'abv-only');assert.ok(r.url.includes(source));assert.match(r.supports,/proof.*recorded/i);assert.equal(getProductStrengthReference({...e,name:e.name+' other release'}),null);assert.equal(getProductStrengthReference({...e,strength:{...e.strength,abv:abv+1}}),null);
 }
 assert.match(getProductStrengthReference(entries.find(x=>x.id==='the-glenlivet-14-year-cognac-cask-selection')).supports,/cognac/i);
 assert.equal(getProductStrengthReference(entries.find(x=>x.id==='yellow-spot-12-year')).numericScope,'abv-and-proof');assert.equal(getProductStrengthReference(entries.find(x=>x.id==='herradura-blanco')),null);
});
test('same ABV Glenlivet references preserve separate exact links rather than substituting another age or cask',async()=>{
 const ui=await mount('?drink=the-glenlivet-12-year&compare=the-glenlivet-14-year-cognac-cask-selection');try{await until(()=>ui.$('#compareOutput:not([hidden])'));const cells=[...ui.$('#compareStrengthReference').querySelectorAll('[data-strength-evidence]')];assert.deepEqual(cells.map(c=>c.dataset.strengthEvidence),['matched','matched']);for(const c of cells)assert.match(c.textContent,/40.0% ABV.*80.0 proof.*ABV explicitly sourced · proof recorded/s);assert.match(cells[0].querySelector('a').href,/12-year-old/);assert.match(cells[1].querySelector('a').href,/14-year-old/);assert.match(ui.$('#compareStrengthReference').textContent,/not verified venue strength or serving size/);}
 finally{ui.close();}
});
