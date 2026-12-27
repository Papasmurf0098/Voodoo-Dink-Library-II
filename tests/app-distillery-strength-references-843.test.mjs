import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {getProductStrengthReference} from '../js/provenance.js';
const rows=JSON.parse(readFileSync(new URL('data/drinks.json',root))).entries;
test('eight named distillery references support exact existing strengths, not brand-wide numbers',()=>{
 for(const [id,abv,proof] of [['eagle-rare-10-year',45,90],['wl-weller-antique-107',53.5,107],['wl-weller-special-reserve',45,90],['colonel-eh-taylor-jr-small-batch',50,100],['colonel-eh-taylor-jr-single-barrel',50,100],['old-charter-oak-chinkapin-oak',46.5,93],['blantons-gold-edition',51.5,103],['wheatley-vodka',41,82]]){
  const e=rows.find(x=>x.id===id),r=getProductStrengthReference(e);assert.ok(r,id);assert.equal(r.abv,abv);assert.equal(r.proof,proof);assert.equal(r.numericScope,'abv-and-proof');assert.equal(r.accessed,'2026-12-27');assert.equal(getProductStrengthReference({...e,name:e.name+' other release'}),null);
 }
});
test('Weller Antique strength recall keeps exact 107 proof evidence and product caveat',async()=>{
 const ui=await mount('?strength=reference&q=Weller+Antique+107');try{ui.click('[data-action="study-start-strength"]');ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/53\.5% ABV.*107 proof/s);assert.match(ui.$('#studyAnswer').textContent,/not verified venue/i);assert.ok(ui.$('#studyAnswer a[href*="w-l-weller-antique-107"]'));ui.click('[data-action="study-open-profile"]');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');assert.match(ui.$('#profileProductStrengthEvidence').textContent,/53\.5% ABV.*107 proof/s);
 }finally{ui.close();}
});
