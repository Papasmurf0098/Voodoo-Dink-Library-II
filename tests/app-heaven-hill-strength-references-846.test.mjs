import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {getProductStrengthReference} from '../js/provenance.js';
const rows=JSON.parse(readFileSync(new URL('data/drinks.json',root))).entries;
test('eight named Heaven Hill family product sources distinguish proof-only source from both numbers',()=>{
 for(const [id,abv,proof] of [['bernheim-original-wheat-whiskey',45,90],['mellow-corn',50,100],['heaven-hill-bottled-in-bond-7-year',50,100],['elijah-craig-small-batch',47,94],['elijah-craig-toasted-barrel',47,94],['evan-williams-1783-small-batch',45,90],['evan-williams-bottled-in-bond-100-proof',50,100],['evan-williams-black-label',43,86]]){
  const e=rows.find(x=>x.id===id),r=getProductStrengthReference(e);assert.ok(r,id);assert.equal(r.abv,abv);assert.equal(r.proof,proof);assert.equal(r.numericScope,id==='evan-williams-black-label'?'abv-and-proof':'proof-only');assert.equal(r.accessed,'2026-12-27');assert.equal(getProductStrengthReference({...e,name:e.name+' other release'}),null);
 }
});
test('proof-only source describes existing ABV as catalog reference, not a direct separate measurement',async()=>{
 const ui=await mount('?strength=reference&q=Bernheim+Original+Wheat+Whiskey');try{ui.click('[data-action="study-start-strength"]');ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/45% ABV.*90 proof/s);assert.match(ui.$('#studyAnswer').textContent,/proof only.*ABV is the unchanged recorded catalog reference/i);assert.ok(ui.$('#studyAnswer a[href*="bernheim-straight-wheat-whiskey"]'));ui.click('[data-action="study-open-profile"]');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');ui.click('[data-action="profile-strength-source-jump"]');assert.match(ui.$('#profileProductStrengthEvidence').textContent,/proof only.*ABV is the unchanged recorded catalog reference/i);
 }finally{ui.close();}
});
