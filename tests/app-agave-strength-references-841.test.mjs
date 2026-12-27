import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {getProductStrengthReference} from '../js/provenance.js';
const rows=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const ids=['casamigos-blanco','casamigos-reposado','casamigos-anejo','don-julio-blanco','don-julio-reposado','don-julio-70-cristalino','don-julio-1942','patron-silver','patron-extra-anejo','espolon-blanco'];
test('ten retrieved exact agave references preserve expression and market scope, not brand-wide ABV',()=>{
 for(const id of ids){const e=rows.find(e=>e.id===id),r=getProductStrengthReference(e);assert.ok(r,id);assert.equal(r.abv,40);assert.equal(r.proof,80);assert.equal(r.accessed,'2026-12-27');assert.match(r.type,/producer/);assert.equal(r.numericScope,id==='espolon-blanco'?'abv-and-proof':'abv-only');assert.equal(getProductStrengthReference({...e,name:e.name+' High Proof'}),null);}
 assert.match(getProductStrengthReference(rows.find(e=>e.id==='don-julio-70-cristalino')).supports,/international.*38–40%/i);
 assert.match(getProductStrengthReference(rows.find(e=>e.id==='patron-silver')).supports,/not.*high-proof/i);
});
test('exact Casamigos three expressions offer fully sourced ordinary practice without a redundant control',async()=>{
 const ui=await mount('?strength=reference&q=Casamigos+Blanco');try{
  assert.match(ui.$('[data-action="study-start-strength"]').textContent,/\(1\)/);assert.equal(ui.$('[data-action="study-start-strength-source"]').hidden,true);ui.click('[data-action="study-start-strength"]');ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/40% ABV.*80 proof/s);assert.match(ui.$('#studyAnswer').textContent,/ABV only/);assert.ok(ui.$('#studyAnswer a[href*="/our-tequilas/blanco"]'));ui.click('[data-action="study-open-profile"]');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');assert.match(ui.$('#profileProductStrengthEvidence').textContent,/ABV only/);assert.match(ui.$('#latestEvidence').textContent,/2026-12-23/);
 }finally{ui.close();}
});
