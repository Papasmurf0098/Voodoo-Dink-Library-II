import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {getProductStrengthReference} from '../js/provenance.js';
const rows=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
test('five exact beer sources verify an ABV without inventing proof or venue strength',()=>{
 for(const [id,abv] of [['funky-buddha-floridian',5.2],['funky-buddha-hop-gun',7],['abita-andygator',8],['la-fin-du-monde',9],['michelob-ultra',4.2]]){
  const e=rows.find(x=>x.id===id),r=getProductStrengthReference(e);assert.ok(r,id);assert.equal(r.abv,abv);assert.equal(r.proof,undefined);assert.equal(r.numericScope,'abv-only');assert.equal(r.accessed,'2026-12-27');assert.doesNotMatch(r.supports,/\bproof\b/i);assert.equal(getProductStrengthReference({...e,name:e.name+' other variant'}),null);assert.equal(getProductStrengthReference({...e,strength:{...e.strength,proof:abv*2}}),null);
 }
 assert.equal(getProductStrengthReference(rows.find(x=>x.id==='stella-artois')),null);
});
test('beer source evidence and recall omit unrecorded proof while maintaining direct source and venue caveat',async()=>{
 const ui=await mount('?family=Beer&strength=reference&q=Funky+Buddha+Floridian');try{
  ui.click('[data-action="study-start-strength"]');ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/5\.2% ABV/);assert.doesNotMatch(ui.$('#studyAnswer').textContent,/\bproof\b/i);assert.match(ui.$('#studyAnswer').textContent,/not verified venue/i);assert.ok(ui.$('#studyAnswer a[href*="funkybuddha.com/beer/floridian"]'));
  ui.click('[data-action="study-open-profile"]');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');assert.match(ui.$('#profileProductStrengthEvidence').textContent,/5\.2% ABV/);assert.doesNotMatch(ui.$('#profileProductStrengthEvidence').textContent,/undefined|\bproof\b/i);
 }finally{ui.close();}
});
