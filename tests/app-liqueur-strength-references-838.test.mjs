import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {getProductStrengthReference} from '../js/provenance.js';
const rows=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
test('six exact producer liqueur checks preserve the bottle scope and ABV-only distinction',()=>{
 for(const [id,abv,proof,unit] of [['aperol',11,22,'abv-only'],['stgermain-elderflower-liqueur',20,40,'abv-and-proof'],['licor-43-original',31,62,'abv-only'],['green-chartreuse',55,110,'abv-only'],['yellow-chartreuse',43,86,'abv-only'],['amaro-nonino-quintessentia',35,70,'abv-only']]){
  const e=rows.find(e=>e.id===id),r=getProductStrengthReference(e);assert.ok(r,id);assert.equal(r.abv,abv);assert.equal(r.proof,proof);assert.equal(r.numericScope,unit);assert.match(r.type,/producer/);assert.equal(r.accessed,'2026-12-27');assert.equal(getProductStrengthReference({...e,name:e.name+' special edition'}),null);
 }
 assert.equal(getProductStrengthReference(rows.find(e=>e.id==='pernod-absinthe-superieure')),null);
});
test('Aperol recall displays producer ABV-only evidence, not mixed Aperol Spritz strength or inferred source proof',async()=>{
 const ui=await mount('?strength=reference&q=Aperol');try{
  ui.click('[data-action="study-start-strength"]');ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyQuestion').textContent,/^Aperol$/);const answer=ui.$('#studyAnswer');assert.match(answer.textContent,/11% ABV.*22 proof/s);assert.match(answer.textContent,/ABV only/);assert.match(answer.textContent,/not.*Spritz/i);assert.match(answer.textContent,/checked 2026-12-27/);assert.ok(answer.querySelector('a[href*="aperol.com/en-us/faq/about-aperol"]'));
  ui.click('[data-action="study-open-profile"]');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');assert.match(ui.$('#profileProductStrengthEvidence').textContent,/ABV only/);assert.match(ui.$('#latestEvidence').textContent,/2026-12-23/);
 }finally{ui.close();}
});
